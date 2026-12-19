import type { ReactNode } from 'react';
import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import { currentPrefs } from '../../services/settings';
import { edge as EDGE } from '../../theme';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  disabled?: boolean;
  /** Face colour, the darker band under it, and an optional outline. */
  face: string;
  edgeColor: string;
  borderColor?: string;
  radius: number;
  style?: StyleProp<ViewStyle>;
  faceStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
  accessibilityState?: { selected?: boolean; disabled?: boolean; checked?: boolean };
  accessibilityHint?: string;
  /** Depth of the band; flat surfaces can pass 0 to keep the same press motion without the band. */
  depth?: number;
};

/**
 * The chunky, tactile press used everywhere: a coloured face sitting on a darker band. Pressing sinks the
 * face onto the band, with a light tick on the phone.
 */
export function Pressable3D({
  children, onPress, onLongPress, disabled, face, edgeColor, borderColor, radius, style, faceStyle,
  accessibilityLabel, accessibilityState, accessibilityHint, depth = EDGE,
}: Props) {
  const down = useSharedValue(0);
  const faceAnim = useAnimatedStyle(() => ({ transform: [{ translateY: down.value * depth }] }));

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled, ...accessibilityState }}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => {
        down.value = withTiming(1, { duration: 60 });
        if (currentPrefs().haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }}
      onPressOut={() => { down.value = withTiming(0, { duration: 110 }); }}
      style={[{ paddingBottom: depth }, style]}
    >
      <Animated.View
        style={[
          { position: 'absolute', left: 0, right: 0, bottom: 0, top: depth, borderRadius: radius, backgroundColor: edgeColor },
        ]}
      />
      <Animated.View
        style={[
          { backgroundColor: face, borderRadius: radius, borderWidth: borderColor ? 2 : 0, borderColor },
          faceStyle,
          faceAnim,
        ]}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}
