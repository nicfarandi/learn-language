import { StyleSheet, Text, View } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';
import type { Place } from '../content/places';
import { cardShadow, fonts, radius, spacing, sz, typography, usePalette, useStyles, type Palette } from '../theme';
import { Character } from './characters/Character';
import { CheckIcon } from './Icons';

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
  });
