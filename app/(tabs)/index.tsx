import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS, UNITS } from '../../content/fr';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { CheckIcon, ChevronIcon, HeadphonesIcon, LockIcon } from '../../src/components/Icons';
import { usePrefs } from '../../src/hooks/usePrefs';
import { setPref } from '../../src/services/settings';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { DAILY_GOAL_MINUTES, getActivity, type Activity } from '../../src/services/activity';
import { getAllProgress, type LessonProgress } from '../../src/services/progress';
import { getReviewIds } from '../../src/services/review';
import { reviewItems } from '../../src/utils/review';
import { isLessonOpen, nextLesson } from '../../src/utils/unlock';
import { cardShadow, fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../../src/theme';

const ORDER = LESSONS.map((l) => l.lesson.id);
const ALL_LESSONS = LESSONS.map((l) => l.lesson);
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

type Data = { progress: Record<string, LessonProgress>; activity: Activity; review: number; hour: number; day: number };
const EMPTY: Data = {
  progress: {}, review: 0, hour: 9, day: 1,
  activity: { streak: 0, totalXp: 0, todayXp: 0, practisedToday: false, todayMinutes: 0, totalMinutes: 0 },
};

/** Today: what to do now (one Continue card, the daily goal, a quick review), then the town's postcards. */
export default function Today() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(async (): Promise<Data> => {
    const [progress, activity, ids] = await Promise.all([getAllProgress(), getActivity(), getReviewIds()]);
    const items = reviewItems(ALL_LESSONS, ids);
    const at = new Date();
    return { progress, activity, review: items.words.length + items.gaps.length, hour: at.getHours(), day: at.getDay() };
  }, []);
  const { data, error } = useFocusQuery<Data>(load, EMPTY);
  const { progress, activity } = data;
  // Only lessons still in the course count, in case an old lesson id stays in the database.
  const finished = useMemo(() => new Set(ORDER.filter((id) => progress[id])), [progress]);
  const next = nextLesson(ORDER, finished);
  const nextRef = LESSONS.find((l) => l.lesson.id === next);
  const greeting = data.hour >= 18 ? 'Bonsoir !' : 'Bonjour !';
  const { listening } = usePrefs();

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={s.header}>
          <View style={s.flex}>
            <Text style={s.day}>{DAYS[data.day]}</Text>
            <Text style={s.hello} accessibilityRole="header">{greeting}</Text>
          </View>
          <Pressable
            onPress={() => { void setPref('listening', !listening); }}
            accessibilityRole="switch"
            accessibilityState={{ checked: listening }}
            accessibilityLabel="Listening"
            accessibilityHint={listening ? 'Turns listening questions and auto-play off' : 'Turns listening back on'}
            style={[s.listen, !listening && s.listenOff]}
          >
            <HeadphonesIcon size={sz(22)} color={listening ? p.primary : p.textMuted} off={!listening} />
            <Text style={[s.listenText, { color: listening ? p.primary : p.textMuted }]}>{listening ? 'On' : 'Off'}</Text>
          </Pressable>
          <GoalRing minutes={activity.todayMinutes} goal={DAILY_GOAL_MINUTES} />
        </View>
        {error && <Text style={s.error}>Could not load your progress: {error}</Text>}

        {nextRef ? (
          <Animated.View entering={FadeInDown.springify().damping(16)} style={s.hero}>
            {(() => {
              const place = placeOf(nextRef.unit.id);
              const i = nextRef.unit.lessons.findIndex((l) => l.id === nextRef.lesson.id);
              return (
                <>
                  <View style={s.heroTop}>
                    <View style={s.flex}>
                      <View style={[s.chip, { backgroundColor: place.bg }]}>
                        <Text style={[s.chipText, { color: place.ink }]}>UNIT {nextRef.unit.number} · {place.name.toUpperCase()}</Text>
                      </View>
                      <Text style={s.heroTitle}>{nextRef.lesson.title}</Text>
                      <Text style={s.muted}>Lesson {i + 1} of {nextRef.unit.lessons.length} · about 5 min</Text>
                      <View style={s.dots}>
                        {nextRef.unit.lessons.map((l, k) => (
                          <View key={l.id} style={[s.dot, k < i && { backgroundColor: place.ink }, k === i && [s.dotNow, { backgroundColor: place.ink }]]} />
                        ))}
                      </View>
                    </View>
                    <Character who={place.who} size={sz(118)} />
                  </View>
                  <Text style={s.goal}>{nextRef.lesson.goal}</Text>
                  <Button label={finished.size === 0 ? 'Start' : 'Continue'} onPress={() => router.push(`/lesson/${nextRef.lesson.id}`)} />
                </>
              );
            })()}
          </Animated.View>
        ) : (
          <View style={[s.hero, s.center]}>
            <Character who="minou" mood="cheer" size={sz(120)} />
            <Text style={s.heroTitle}>Every lesson done!</Text>
            <Text style={s.muted}>More places are on the way. Replay any lesson from the town below.</Text>
          </View>
        )}

        {data.review > 0 && (
          <Pressable3D
            onPress={() => router.push('/lesson/review')}
            face={p.card}
            edgeColor={p.borderEdge}
            radius={radius.lg}
            accessibilityLabel={`Quick review, ${data.review} items`}
            faceStyle={s.review}
          >
            <View style={s.reviewBadge}><Text style={s.reviewCount}>{Math.min(data.review, 99)}</Text></View>
            <View style={s.flex}>
              <Text style={s.cardTitle}>Quick review</Text>
              <Text style={s.small}>Words you missed before · 2 min</Text>
            </View>
            <ChevronIcon size={sz(22)} color={p.primary} />
          </Pressable3D>
        )}

        <Text style={s.section} accessibilityRole="header">Your town</Text>
        <View style={s.grid}>
          {UNITS.map((unit) => {
            const place = placeOf(unit.id);
            const done = unit.lessons.filter((l) => progress[l.id]).length;
            const open = isLessonOpen(ORDER, unit.lessons[0].id, finished);
            const complete = done === unit.lessons.length;
            return (
              <View key={unit.id} style={s.cell}>
                <Pressable3D
                  onPress={() => router.push(`/unit/${unit.id}`)}
                  face={place.bg}
                  edgeColor={place.bg}
                  radius={radius.lg}
                  depth={0}
                  accessibilityLabel={`${place.name}, unit ${unit.number}: ${unit.title}. ${open ? `${done} of ${unit.lessons.length} stamps` : 'locked'}`}
                  faceStyle={[s.postcard, !open && s.locked]}
                >
                  <View style={s.postTop}>
                    <View style={s.flex}>
                      <Text style={[s.postName, { color: place.ink }]} numberOfLines={2}>{place.name}</Text>
                      <Text style={[s.postUnit, { color: place.ink }]}>Unit {unit.number}</Text>
                    </View>
                    <View style={[s.stamp, { borderColor: place.ink }, complete && { backgroundColor: place.ink }]}>
                      {complete ? <CheckIcon size={sz(16)} color={p.onSolid} />
                        : open ? <Text style={[s.stampText, { color: place.ink }]}>{done}/{unit.lessons.length}</Text>
                          : <LockIcon size={sz(14)} color={place.ink} />}
                    </View>
                  </View>
                  <View style={s.postArt}>
                    <Character who={place.who} mood={open ? 'happy' : 'sleepy'} size={sz(76)} />
                  </View>
                </Pressable3D>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

/** Minutes practised today against the daily goal, as a ring. */
function GoalRing({ minutes, goal }: { minutes: number; goal: number }) {
  const p = usePalette();
  const s = useStyles(makeStyles);
  const r = 22;
  const c = 2 * Math.PI * r;
  const v = Math.min(1, minutes / goal);
  return (
    <View style={s.ring} accessible accessibilityLabel={`${minutes} of ${goal} minutes today`}>
      <Svg width={sz(58)} height={sz(58)} viewBox="0 0 58 58">
        <Circle cx={29} cy={29} r={r} stroke={p.border} strokeWidth={7} fill="none" />
        {v > 0 && (
          <Circle cx={29} cy={29} r={r} stroke={v >= 1 ? p.success : p.goal} strokeWidth={7} fill="none" strokeLinecap="round"
            strokeDasharray={`${c * v} ${c}`} transform="rotate(-90 29 29)" />
        )}
      </Svg>
      <View style={s.ringLabel}>
        {v >= 1 ? <CheckIcon size={sz(20)} color={p.success} /> : <Text style={s.ringText}>{minutes}/{goal}</Text>}
      </View>
    </View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.xs },
    flex: { flex: 1 },
    center: { alignItems: 'center' },
    day: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    hello: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText },
    hero: { backgroundColor: p.card, borderRadius: radius.xl, padding: spacing.lg, gap: spacing.md, ...cardShadow(p) },
    heroTop: { flexDirection: 'row', alignItems: 'center' },
    chip: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: spacing.md, paddingVertical: 3 },
    chipText: { fontSize: typography.small - 1, fontFamily: fonts.bold, letterSpacing: 0.4 },
    heroTitle: { fontSize: typography.title, fontFamily: fonts.title, color: p.text, marginTop: spacing.sm },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    goal: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    dots: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
    dot: { width: sz(8), height: sz(8), borderRadius: 999, backgroundColor: p.border },
    dotNow: { width: sz(22) },
    review: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
    reviewBadge: { width: sz(42), height: sz(42), borderRadius: radius.sm, backgroundColor: p.primaryMuted, alignItems: 'center', justifyContent: 'center' },
    reviewCount: { fontSize: typography.large, fontFamily: fonts.title, color: p.primary },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    section: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text, marginTop: spacing.md },
    grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
    cell: { width: '47.5%', flexGrow: 1 },
    postcard: { padding: spacing.md, minHeight: sz(138), overflow: 'hidden' },
    locked: { opacity: 0.55 },
    postTop: { flexDirection: 'row', gap: spacing.xs },
    postName: { fontSize: typography.body + 1, fontFamily: fonts.title },
    postUnit: { fontSize: typography.small, fontFamily: fonts.regular, opacity: 0.85 },
    stamp: { width: sz(36), height: sz(36), borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-12deg' }] },
    stampText: { fontSize: typography.small - 1, fontFamily: fonts.title },
    postArt: { position: 'absolute', right: -sz(6), bottom: -sz(14) },
    listen: {
      flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: 48, paddingHorizontal: spacing.md,
      borderRadius: 999, backgroundColor: p.primaryMuted, marginRight: spacing.sm,
    },
    listenOff: { backgroundColor: p.sunken },
    listenText: { fontSize: typography.small, fontFamily: fonts.title },
    ring: { width: sz(58), height: sz(58), alignItems: 'center', justifyContent: 'center' },
    ringLabel: { position: 'absolute', alignItems: 'center', justifyContent: 'center' },
    ringText: { fontSize: typography.small, fontFamily: fonts.title, color: p.text },
  });
