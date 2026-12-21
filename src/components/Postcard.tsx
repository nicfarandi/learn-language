import { useState } from 'react';
import { Pressable, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInUp, ZoomIn } from 'react-native-reanimated';
import type { Joke } from '../content/jokes';
import type { Place } from '../content/places';
import type { Reading } from '../content/types';
import { cardShadow, fonts, radius, spacing, sz, touchTarget, typography, usePalette, useStyles, type Palette } from '../theme';
import { Button } from './Button';
import { Character, type Who } from './characters/Character';
import { BookIcon, CheckIcon } from './Icons';

/** Opens the phone's share sheet with a text summary. A closed sheet or an error is fine: nothing to do. */
export function shareText(message: string): void {
  Share.share({ message }).catch(() => {});
}

/**
 * A postcard from a place in Minou's town, with one stamp per finished lesson. The newest stamp lands
 * with a little thump. Shown at the end of a lesson.
 */
export function Postcard({ place, stamps, total }: { place: Place; stamps: number; total: number }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  return (
    <Animated.View entering={ZoomIn.delay(250).springify().damping(14)} style={s.card}
      accessible accessibilityLabel={`Postcard from ${place.name}: ${stamps} of ${total} stamps`}>
      <View style={[s.inner, { borderColor: place.ink }]}>
        <View style={s.flex}>
          <Text style={s.name}>{place.name}</Text>
          <Text style={s.en}>{place.en}</Text>
          <View style={s.stamps}>
            {Array.from({ length: total }, (_, i) => {
              const done = i < stamps;
              const newest = i === stamps - 1;
              const dot = (
                <View style={[s.stamp, done ? { backgroundColor: place.ink, borderColor: place.ink } : { borderColor: place.ink }]}>
                  {done && <CheckIcon size={sz(16)} color={p.onSolid} />}
                </View>
              );
              return newest ? (
                <Animated.View key={i} entering={ZoomIn.delay(700).springify().damping(7).stiffness(260)}>{dot}</Animated.View>
              ) : <View key={i}>{dot}</View>;
            })}
          </View>
          <Text style={s.en}>{stamps >= total ? 'Postcard complete!' : `${stamps} of ${total} stamps`}</Text>
        </View>
        <View style={[s.picture, { backgroundColor: place.bg }]}>
          <Character who={place.who} mood={stamps >= total ? 'cheer' : 'happy'} size={sz(84)} />
        </View>
      </View>
    </Animated.View>
  );
}

const NAMES: Record<Who, string> = {
  minou: 'Minou', noisette: 'Noisette', basile: 'Basile', plume: 'Plume', capucine: 'Capucine', olive: 'Olive',
};

/** A bonus postcard from a neighbour, with a little French joke and, on demand, why it is funny. */
export function JokePostcard({ place, joke }: { place: Place; joke: Joke }) {
  const s = useStyles(makeStyles);
  const [why, setWhy] = useState(false);
  return (
    <Animated.View entering={FadeInUp.delay(400)} style={[s.card, s.bonus]}>
      <View style={[s.inner, s.column, { borderColor: place.ink }]}>
        <View style={s.bonusTop}>
          <View style={[s.picture, { backgroundColor: place.bg }]}>
            <Character who={place.who} mood="cheer" size={sz(56)} />
          </View>
          <View style={s.flex}>
            <Text style={s.kicker}>BONUS · A POSTCARD</Text>
            <Text style={s.name}>From {NAMES[place.who]}</Text>
          </View>
        </View>
        <Text style={s.joke}>{joke.fr}</Text>
        <Text style={s.en}>{joke.en}</Text>
        {why ? <Text style={s.why}>{joke.why}</Text> : (
          <Pressable onPress={() => setWhy(true)} accessibilityRole="button" accessibilityLabel="Why is it funny?" style={s.link} hitSlop={8}>
            <Text style={[s.linkText, { color: place.ink }]}>Why is it funny?</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

/** A bonus culture note from the course: its title and first lines, the rest on demand. */
export function CultureBonus({ reading }: { reading: Reading }) {
  const s = useStyles(makeStyles);
  const p = usePalette();
  const [all, setAll] = useState(false);
  const lines = reading.lines.filter((l) => l.fr.trim());
  const shown = all ? lines : lines.slice(0, 3);
  return (
    <Animated.View entering={FadeInUp.delay(400)} style={[s.card, s.bonus]}>
      <View style={[s.inner, s.column, { borderColor: p.success }]}>
        <View style={s.bonusTop}>
          <View style={[s.icon, { backgroundColor: p.success }]}><BookIcon size={sz(22)} color={p.onSolid} /></View>
          <View style={s.flex}>
            <Text style={s.kicker}>BONUS · CULTURE</Text>
            <Text style={s.name}>{reading.title}</Text>
          </View>
        </View>
        {shown.map((l, i) => (
          <View key={i} style={s.line}>
            <Text style={s.lineFr}>{l.fr}</Text>
            <Text style={s.en}>{l.en}</Text>
          </View>
        ))}
        {lines.length > shown.length && (
          <Pressable onPress={() => setAll(true)} accessibilityRole="button" accessibilityLabel="Read it all" style={s.link} hitSlop={8}>
            <Text style={[s.linkText, { color: p.primary }]}>Read it all</Text>
          </Pressable>
        )}
      </View>
    </Animated.View>
  );
}

/** "Share this postcard": a button that sends a text summary through the share sheet. */
export function ShareButton({ label = 'Share this postcard', message }: { label?: string; message: string }) {
  return <Button label={label} kind="secondary" onPress={() => shareText(message)} accessibilityHint="Opens your phone's share sheet" />;
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    card: { backgroundColor: p.card, borderRadius: radius.lg, padding: spacing.sm, transform: [{ rotate: '-1.5deg' }], ...cardShadow(p) },
    inner: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 2, borderStyle: 'dashed', borderRadius: radius.md, padding: spacing.md },
    flex: { flex: 1, gap: spacing.xs },
    name: { fontSize: typography.large + 1, fontFamily: fonts.title, color: p.text },
    en: { fontSize: typography.small, fontFamily: fonts.regular, color: p.textMuted },
    stamps: { flexDirection: 'row', gap: spacing.sm, marginVertical: spacing.xs },
    stamp: { width: sz(28), height: sz(28), borderRadius: 999, borderWidth: 2, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
    picture: { borderRadius: radius.md, padding: spacing.xs },
    bonus: { transform: [{ rotate: '1deg' }] },
    column: { flexDirection: 'column', alignItems: 'stretch', gap: spacing.sm },
    bonusTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    kicker: { fontSize: typography.small - 1, fontFamily: fonts.bold, color: p.textMuted, letterSpacing: 0.6 },
    icon: { width: sz(44), height: sz(44), borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
    joke: { fontSize: typography.large, fontFamily: fonts.bold, color: p.text, lineHeight: typography.large * 1.35 },
    why: { fontSize: typography.body, fontFamily: fonts.regular, color: p.text, fontStyle: 'italic' },
    link: { minHeight: touchTarget, justifyContent: 'center', alignSelf: 'flex-start' },
    linkText: { fontSize: typography.body, fontFamily: fonts.bold },
    line: { gap: 2 },
    lineFr: { fontSize: typography.body, fontFamily: fonts.bold, color: p.text },
  });
