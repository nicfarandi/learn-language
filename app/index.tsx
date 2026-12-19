import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import { router } from 'expo-router';
import Constants from 'expo-constants';
import Animated, {
  cancelAnimation, Easing, FadeIn, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withTiming, ZoomIn,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LESSONS, UNITS } from '../content/fr';
import type { Lesson, Unit } from '../src/content/types';
import { Button } from '../src/components/Button';
import { Character, type Who } from '../src/components/characters/Character';
import { CheckIcon, CrownIcon, FlameIcon, GearIcon, LockIcon, StarIcon } from '../src/components/Icons';
import { Pressable3D } from '../src/components/ui/Pressable3D';
import { useFocusQuery } from '../src/hooks/useFocusQuery';
import { getActivity, type Activity } from '../src/services/activity';
import { getAllProgress, type LessonProgress } from '../src/services/progress';
import { isLessonOpen, nextLesson } from '../src/utils/unlock';
import { FLAG, fonts, radius, spacing, sz, touchTarget, typography, unitColor, usePalette, useStyles, type Palette } from '../src/theme';

const ORDER = LESSONS.map((l) => l.lesson.id);
/** Sideways offset of each lesson node, in node widths, so the path winds down the screen. */
const WIGGLE = [0, 0.75, 1.1, 0.75];
const FRIENDS: Who[] = ['coco', 'lea', 'hugo'];

type Data = { progress: Record<string, LessonProgress>; activity: Activity };
const EMPTY: Data = { progress: {}, activity: { streak: 0, totalXp: 0, todayXp: 0, practisedToday: false } };

export default function Home() {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const load = useCallback(async () => ({ progress: await getAllProgress(), activity: await getActivity() }), []);
  const { data, error } = useFocusQuery<Data>(load, EMPTY);
  const { progress, activity } = data;
  // Only lessons still in the course count, in case an old lesson id stays in the database.
  const finished = useMemo(() => new Set(ORDER.filter((id) => progress[id])), [progress]);
  const next = nextLesson(ORDER, finished);
  const [selected, setSelected] = useState<string | null>(null);

  const scroll = useRef<ScrollViewInstance>(null);
  const scrolled = useRef(false);
  const onCurrentLayout = (y: number) => {
    if (scrolled.current) return;
    scrolled.current = true;
    scroll.current?.scrollTo({ y: Math.max(0, y - sz(260)), animated: false });
  };

  return (
    <SafeAreaView style={s.screen} edges={['top']}>
      <View style={s.topBar}>
        <Pressable onPress={() => router.push('/releases')} accessibilityRole="button" accessibilityLabel="What’s new" style={s.flag}>
          <View style={s.flagIcon}>
            {FLAG.map((c) => <View key={c} style={[s.flagBand, { backgroundColor: c }]} />)}
          </View>
          <Text style={s.version}>v{Constants.expoConfig?.version}</Text>
        </Pressable>
        <View style={s.stat} accessible accessibilityLabel={`${activity.streak} day streak`}>
          <FlameIcon size={sz(26)} color={activity.practisedToday ? p.streak : p.lockedIcon} />
          <Text style={[s.statText, { color: activity.practisedToday ? p.streak : p.lockedIcon }]}>{activity.streak}</Text>
        </View>
        <View style={s.stat} accessible accessibilityLabel={`${activity.totalXp} XP`}>
          <StarIcon size={sz(26)} color={p.xp} />
          <Text style={[s.statText, { color: p.warningText }]}>{activity.totalXp}</Text>
        </View>
        <Pressable onPress={() => router.push('/settings')} accessibilityRole="button" accessibilityLabel="Settings" style={s.gear}>
          <GearIcon size={sz(28)} color={p.textMuted} hole={p.background} />
        </Pressable>
      </View>

      <ScrollView ref={scroll} contentContainerStyle={s.body}>
        {error && <Text style={s.error}>Could not load your progress: {error}</Text>}
        {UNITS.map((unit) => (
          <UnitSection
            key={unit.id}
            unit={unit}
            progress={progress}
            finished={finished}
            next={next}
            selected={selected}
            onSelect={(id) => setSelected(selected === id ? null : id)}
            onCurrentLayout={onCurrentLayout}
          />
        ))}
        {!next && (
          <View style={s.allDone}>
            <Character who="coco" mood="cheer" size={sz(120)} />
            <Text style={s.allDoneTitle}>You finished every lesson!</Text>
            <Text style={s.muted}>More units are on the way. Replay any lesson to earn a crown.</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function UnitSection({ unit, progress, finished, next, selected, onSelect, onCurrentLayout }: {
  unit: Unit; progress: Record<string, LessonProgress>; finished: Set<string>; next: string | null;
  selected: string | null; onSelect: (id: string) => void; onCurrentLayout: (y: number) => void;
}) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const color = unitColor(unit.number);
  const [showCanDo, setShowCanDo] = useState(false);
  const side = unit.number % 2 === 0 ? 1 : -1;
  const sectionY = useRef(0);

  return (
    <View onLayout={(e) => { sectionY.current = e.nativeEvent.layout.y; }}>
      <Pressable3D
        onPress={() => setShowCanDo(!showCanDo)}
        face={color.fill}
        edgeColor={color.edge}
        radius={radius.lg}
        accessibilityLabel={`Unit ${unit.number}: ${unit.title}`}
        accessibilityHint={showCanDo ? 'Hides what you will be able to do' : 'Shows what you will be able to do'}
        accessibilityState={{ checked: showCanDo }}
        faceStyle={s.banner}
      >
        <Text style={s.bannerKicker}>UNIT {unit.number}</Text>
        <Text style={s.bannerTitle}>{unit.title}</Text>
        {showCanDo ? (
          <Animated.View entering={FadeIn} style={s.canDo}>
            {unit.canDo.map((c) => <Text key={c} style={s.bannerText}>✓  {c}</Text>)}
          </Animated.View>
        ) : (
          <Text style={s.bannerText} numberOfLines={2}>{unit.summary}</Text>
        )}
      </Pressable3D>

      <View style={s.path}>
        {unit.lessons.map((lesson, i) => {
          const state = progress[lesson.id]
            ? (progress[lesson.id].best_score === progress[lesson.id].total ? 'crown' : 'done')
            : lesson.id === next ? 'current' : isLessonOpen(ORDER, lesson.id, finished) ? 'open' : 'locked';
          const offset = WIGGLE[i % WIGGLE.length] * side * sz(52);
          return (
            <View key={lesson.id} style={s.nodeRow}
              onLayout={state === 'current' ? (e) => onCurrentLayout(sectionY.current + e.nativeEvent.layout.y) : undefined}>
              <View style={{ transform: [{ translateX: offset }], alignItems: 'center' }}>
                <LessonNode state={state} color={color} label={`Lesson ${i + 1}: ${lesson.title}`} onPress={() => onSelect(lesson.id)} />
              </View>
              {i === 1 && (
                <View style={[s.friend, side > 0 ? { left: spacing.lg } : { right: spacing.lg }]} pointerEvents="none">
                  <Character who={FRIENDS[unit.number % FRIENDS.length]} mood={state === 'locked' ? 'think' : 'happy'} size={sz(110)} />
                </View>
              )}
              {selected === lesson.id && (
                <LessonPopover lesson={lesson} state={state} color={color.fill} progress={progress[lesson.id]} />
              )}
            </View>
          );
        })}
      </View>
      <View style={s.divider}>
        <View style={[s.dividerLine, { backgroundColor: p.border }]} />
      </View>
    </View>
  );
}

type NodeState = 'crown' | 'done' | 'current' | 'open' | 'locked';

function LessonNode({ state, color, label, onPress }: { state: NodeState; color: { fill: string; edge: string }; label: string; onPress: () => void }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const reduce = useReducedMotion();
  const pulse = useSharedValue(0);
  useEffect(() => {
    if (state !== 'current' || reduce) return;
    pulse.value = withRepeat(withTiming(1, { duration: 1300, easing: Easing.out(Easing.quad) }), -1, false);
    return () => cancelAnimation(pulse);
  }, [state, reduce, pulse]);
  const ring = useAnimatedStyle(() => ({ opacity: 0.55 * (1 - pulse.value), transform: [{ scale: 1 + pulse.value * 0.45 }] }));

  const look = {
    crown: { face: p.xp, edge: p.warningEdge, icon: <CrownIcon size={sz(34)} color={p.onSolid} /> },
    done: { face: color.fill, edge: color.edge, icon: <CheckIcon size={sz(34)} color={p.onSolid} /> },
    current: { face: color.fill, edge: color.edge, icon: <StarIcon size={sz(34)} color={p.onSolid} /> },
    open: { face: color.fill, edge: color.edge, icon: <StarIcon size={sz(34)} color={p.onSolid} /> },
    locked: { face: p.locked, edge: p.lockedEdge, icon: <LockIcon size={sz(28)} color={p.lockedIcon} /> },
  }[state];
  const size = sz(72);

  return (
    <View style={s.nodeWrap}>
      {state === 'current' && (
        <Animated.View entering={ZoomIn.springify()} style={s.startBubble}>
          <Text style={[s.startText, { color: color.fill }]}>START</Text>
          <View style={s.startTail} />
        </Animated.View>
      )}
      {state === 'current' && (
        <Animated.View pointerEvents="none" style={[s.ring, { width: size + sz(16), height: size + sz(16), borderColor: color.fill }, ring]} />
      )}
      <Pressable3D
        onPress={onPress}
        face={look.face}
        edgeColor={look.edge}
        radius={size}
        depth={sz(7)}
        accessibilityLabel={`${label}${state === 'locked' ? ', locked' : state === 'crown' ? ', perfect' : state === 'done' ? ', done' : ''}`}
        faceStyle={{ width: size, height: size * 0.9, alignItems: 'center', justifyContent: 'center' }}
      >
        {look.icon}
      </Pressable3D>
    </View>
  );
}

function LessonPopover({ lesson, state, color, progress }: { lesson: Lesson; state: NodeState; color: string; progress?: LessonProgress }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const locked = state === 'locked';
  return (
    <Animated.View entering={ZoomIn.springify().damping(14)} style={[s.popover, { backgroundColor: locked ? p.sunken : color, borderColor: locked ? p.border : color }]}>
      <Text style={[s.popTitle, locked && { color: p.textMuted }]}>{lesson.title}</Text>
      <Text style={[s.popText, locked && { color: p.textMuted }]}>
        {locked ? 'Finish the lessons above to unlock this one.' : lesson.goal}
      </Text>
      {progress && <Text style={s.popText}>Best: {progress.best_score}/{progress.total}{state === 'crown' ? ' · perfect!' : ''}</Text>}
      {!locked && (
        <Button
          label={state === 'current' || state === 'open' ? 'Start' : 'Practise again'}
          kind="secondary"
          onPress={() => router.push(`/lesson/${lesson.id}`)}
        />
      )}
    </Animated.View>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    topBar: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.md,
      borderBottomWidth: 2, borderColor: p.border, minHeight: touchTarget + spacing.sm,
    },
    flag: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, minHeight: touchTarget },
    flagIcon: { flexDirection: 'row', width: sz(34), height: sz(24), borderRadius: sz(6), overflow: 'hidden', borderWidth: 2, borderColor: p.border },
    flagBand: { flex: 1 },
    version: { fontSize: typography.small, fontFamily: fonts.bold, color: p.textMuted },
    stat: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
    statText: { fontSize: typography.large, fontFamily: fonts.black },
    gear: { minWidth: touchTarget, minHeight: touchTarget, alignItems: 'center', justifyContent: 'center' },
    body: { padding: spacing.lg, paddingBottom: spacing.xxl * 2 },
    error: { fontSize: typography.body, fontFamily: fonts.regular, color: p.dangerText, marginBottom: spacing.md },
    muted: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    banner: { padding: spacing.lg, gap: 2 },
    bannerKicker: { fontSize: typography.small, fontFamily: fonts.black, color: p.onSolid, opacity: 0.85, letterSpacing: 0.8 },
    bannerTitle: { fontSize: typography.title, fontFamily: fonts.black, color: p.onSolid },
    bannerText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.onSolid },
    canDo: { gap: spacing.xs, marginTop: spacing.xs },
    path: { paddingVertical: spacing.xl, gap: spacing.lg },
    nodeRow: { alignItems: 'center', minHeight: sz(84), justifyContent: 'center' },
    nodeWrap: { alignItems: 'center', justifyContent: 'center' },
    ring: { position: 'absolute', borderRadius: 999, borderWidth: sz(5), top: -sz(8) },
    startBubble: {
      position: 'absolute', top: -sz(46), backgroundColor: p.card, borderWidth: 2, borderColor: p.border,
      borderRadius: radius.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.xs, zIndex: 2,
    },
    startText: { fontSize: typography.body, fontFamily: fonts.black, letterSpacing: 0.8 },
    startTail: {
      position: 'absolute', bottom: -sz(8), alignSelf: 'center', width: sz(12), height: sz(12), backgroundColor: p.card,
      borderRightWidth: 2, borderBottomWidth: 2, borderColor: p.border, transform: [{ rotate: '45deg' }],
    },
    friend: { position: 'absolute', top: -sz(10) },
    popover: { alignSelf: 'stretch', marginTop: spacing.md, borderRadius: radius.lg, borderWidth: 2, padding: spacing.lg, gap: spacing.sm },
    popTitle: { fontSize: typography.large, fontFamily: fonts.black, color: p.onSolid },
    popText: { fontSize: typography.body, fontFamily: fonts.regular, color: p.onSolid },
    divider: { paddingVertical: spacing.lg },
    dividerLine: { height: 2, borderRadius: 1 },
    allDone: { alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xl },
    allDoneTitle: { fontSize: typography.title, fontFamily: fonts.black, color: p.text, textAlign: 'center' },
  });
