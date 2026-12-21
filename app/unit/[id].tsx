import { useCallback, useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { UNITS } from '../../content/fr';
import { placeOf } from '../../src/content/places';
import { Button } from '../../src/components/Button';
import { Character } from '../../src/components/characters/Character';
import { CheckIcon, CloseIcon, LockIcon, StarIcon } from '../../src/components/Icons';
import { Pressable3D } from '../../src/components/ui/Pressable3D';
import { useFocusQuery } from '../../src/hooks/useFocusQuery';
import { getCourseState, type CourseState } from '../../src/services/checkpoints';
import { LEVEL_GUIDE, examUnitLevel } from '../../src/content/beyond';
import { examForLevel } from '../../content/fr/exams';
import { CHECKPOINT_PASS, CHECKPOINT_SIZE, isCheckpointOpen, isLessonOpenIn, toCourseUnits, unitComplete } from '../../src/utils/unlock';
import { READING_LABEL } from '../../src/components/ReadingCard';
import type { Lesson } from '../../src/content/types';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../../src/theme';

const COURSE = toCourseUnits(UNITS);

/** A place in the town: who lives there, what you'll be able to do, and its four lessons. */
export default function UnitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const s = useStyles(makeStyles);
  const p = usePalette();
  const unit = UNITS.find((u) => u.id === id);
  const load = useCallback(() => getCourseState(COURSE), []);
  const { data } = useFocusQuery<CourseState | null>(load, null);
  const progress = data?.progress ?? {};
  const unlock = data?.unlock;
  const course = useMemo(() => COURSE.find((u) => u.number === unit?.number), [unit]);

  if (!unit) {
    return (
      <SafeAreaView style={[s.screen, s.body]}>
        <Text style={s.title}>Place not found</Text>
        <Button label="Back" onPress={() => router.back()} />
      </SafeAreaView>
    );
  }
  const place = placeOf(unit.id);
  const allDone = Boolean(unlock && course && unitComplete(course, unlock.finished));
  const checkpoint = data?.checkpoints[unit.number];
  const checkpointOpen = Boolean(unlock && isCheckpointOpen(COURSE, unit.number, unlock));
  const examLevel = examUnitLevel(unit.number);
  const exam = examLevel ? examForLevel(examLevel) : undefined;
  // Every lesson of an open place is open, so a lesson is only locked with its place.
  const lockedWhy = 'Pass the checkpoint of the place before to open this one.';
  return (
    <SafeAreaView style={s.screen} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={s.body}>
        <View style={[s.hero, { backgroundColor: place.bg }]}>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Back to town" style={s.close} hitSlop={8}>
            <CloseIcon size={sz(24)} color={place.ink} />
          </Pressable>
          <Character who={place.who} size={sz(150)} />
          <Text style={[s.kicker, { color: place.ink }]}>UNIT {unit.number}</Text>
          <Text style={[s.title, { color: place.ink }]} accessibilityRole="header">{place.name}</Text>
          <Text style={[s.sub, { color: place.ink }]}>{place.en} · {unit.title}</Text>
        </View>
        <View style={s.card}>
          <Text style={s.cardTitle}>{allDone ? 'You can now' : 'You’ll be able to'}</Text>
          {unit.canDo.map((c) => (
            <View key={c} style={s.canDo} accessible accessibilityLabel={`${c}${allDone ? ', done' : ''}`}>
              {allDone ? <CheckIcon size={sz(18)} color={p.success} /> : <View style={s.todo} />}
              <Text style={s.text}>{c}</Text>
            </View>
          ))}
        </View>
        {unit.lessons.map((lesson, i) => {
          const done = Boolean(progress[lesson.id]);
          const open = Boolean(unlock && isLessonOpenIn(COURSE, lesson.id, unlock));
          return (
            <Pressable3D
              key={lesson.id}
              onPress={() => router.push(`/lesson/${lesson.id}`)}
              disabled={!open}
              face={p.card}
              edgeColor={p.borderEdge}
              radius={radius.lg}
              accessibilityLabel={`Lesson ${i + 1}: ${lesson.title}. ${done ? 'Stamped' : open ? 'Ready' : `Locked. ${lockedWhy}`}`}
              faceStyle={[s.lesson, !open && s.locked]}
            >
              <View style={[s.stamp, { borderColor: place.ink }, done && { backgroundColor: place.ink }]}>
                {done ? <CheckIcon size={sz(18)} color={p.onSolid} /> : open ? <Text style={[s.num, { color: place.ink }]}>{i + 1}</Text> : <LockIcon size={sz(16)} color={place.ink} />}
              </View>
              <View style={s.flex}>
                <Text style={s.lessonTitle}>{lesson.title}</Text>
                <Text style={s.small} numberOfLines={2}>{open ? lesson.goal : lockedWhy}</Text>
                {extras(lesson) !== '' && <Text style={[s.extras, { color: place.ink }]}>{extras(lesson)}</Text>}
              </View>
            </Pressable3D>
          );
        })}
        <Pressable3D
          onPress={() => router.push(`/checkpoint/${unit.number}`)}
          disabled={!checkpointOpen && !checkpoint?.passed}
          face={checkpoint?.passed ? place.bg : p.card}
          edgeColor={checkpoint?.passed ? place.bg : p.borderEdge}
          radius={radius.lg}
          accessibilityLabel={`Checkpoint: ${CHECKPOINT_SIZE} questions from this place. ${checkpoint?.passed ? 'Passed' : checkpointOpen ? 'Ready' : 'Locked: finish every lesson first'}`}
          faceStyle={[s.lesson, !checkpointOpen && !checkpoint?.passed && s.locked]}
        >
          <View style={[s.stamp, s.checkStamp, { borderColor: place.ink }, checkpoint?.passed && { backgroundColor: place.ink }]}>
            {checkpoint?.passed ? <StarIcon size={sz(18)} color={p.onSolid} />
              : checkpointOpen ? <StarIcon size={sz(18)} color={place.ink} /> : <LockIcon size={sz(16)} color={place.ink} />}
          </View>
          <View style={s.flex}>
            <Text style={[s.lessonTitle, checkpoint?.passed && { color: place.ink }]}>Checkpoint</Text>
            <Text style={[s.small, checkpoint?.passed && { color: place.ink }]} numberOfLines={2}>
              {checkpoint?.passed
                ? checkpoint.attempts > 0 ? `Stamped · best ${checkpoint.bestPercent} %` : 'Stamped'
                : checkpointOpen
                  ? `${CHECKPOINT_SIZE} questions from this place · pass at ${Math.round(CHECKPOINT_PASS * 100)} % to open the next one`
                  : 'Finish every lesson here to take the checkpoint.'}
            </Text>
          </View>
        </Pressable3D>
        {exam && (
          <Button label={`Practice exam: ${exam.title}`} kind="secondary" onPress={() => router.push(`/exam/${exam.id}`)}
            accessibilityHint="A full mock exam, timed like the real one" />
        )}
        {examLevel && (
          <View style={s.card}>
            <Text style={s.cardTitle}>Beyond the app</Text>
            <Text style={s.small}>
              The {LEVEL_GUIDE[examLevel].exam} needs more than any app can give: hours of real French, and people to talk to. At {examLevel}, try:
            </Text>
            {LEVEL_GUIDE[examLevel].beyond.map((b) => (
              <View key={b} style={s.canDo}>
                <View style={[s.bullet, { backgroundColor: place.ink }]} />
                <Text style={s.text}>{b}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

/** What a lesson holds besides drills, e.g. "Song · Picture it". */
function extras(lesson: Lesson): string {
  const kinds = [...new Set((lesson.readings ?? []).map((r) => READING_LABEL[r.kind]))];
  if (lesson.visuals?.length) kinds.push('Picture it');
  return kinds.join(' · ');
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: p.background },
    body: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
    hero: { borderRadius: radius.xl, alignItems: 'center', padding: spacing.lg, paddingTop: spacing.md },
    close: { alignSelf: 'flex-start', minWidth: touchTarget, minHeight: touchTarget, justifyContent: 'center' },
    kicker: { fontSize: typography.small, fontFamily: fonts.bold, letterSpacing: 0.6, marginTop: spacing.sm },
    title: { fontSize: typography.hero, fontFamily: fonts.title, color: p.text },
    sub: { fontSize: typography.body, fontFamily: fonts.regular, opacity: 0.9 },
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, ...cardShadow(p) },
    cardTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    canDo: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
    text: { flex: 1, fontSize: typography.body, fontFamily: fonts.regular, color: p.text },
    extras: { fontSize: typography.small, fontFamily: fonts.bold, marginTop: 2 },
    lesson: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
    locked: { opacity: 0.55 },
    stamp: { width: sz(40), height: sz(40), borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
    num: { fontSize: typography.large, fontFamily: fonts.title },
    flex: { flex: 1, gap: 2 },
    lessonTitle: { fontSize: typography.large, fontFamily: fonts.title, color: p.text },
    small: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    todo: { width: sz(18), height: sz(18), borderRadius: 999, borderWidth: 2, borderColor: p.border, marginTop: 2 },
    checkStamp: { transform: [{ rotate: '-10deg' }] },
    bullet: { width: sz(8), height: sz(8), borderRadius: 999, marginTop: sz(8) },
  });
