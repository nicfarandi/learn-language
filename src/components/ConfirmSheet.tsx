import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { fonts, spacing, sz, typography, useStyles, type Palette } from '../theme';
import { Button } from './Button';
import { Character, type Mood } from './characters/Character';

/** A bottom sheet that asks before something can't be undone, e.g. leaving a lesson halfway. */
export function ConfirmSheet({ visible, title, body, stay, leave, onStay, onLeave, mood = 'sad' }: {
  visible: boolean; title: string; body: string; stay: string; leave: string; onStay: () => void; onLeave: () => void; mood?: Mood;
}) {
  const s = useStyles(makeStyles);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onStay} statusBarTranslucent>
      <Pressable style={s.overlay} onPress={onStay} accessibilityLabel={stay} />
      <View style={s.sheet}>
        <Character who="minou" mood={mood} size={sz(110)} />
        <Text style={s.title} accessibilityRole="header">{title}</Text>
        <Text style={s.body}>{body}</Text>
        <View style={s.buttons}>
          <Button label={stay} onPress={onStay} />
          <Button label={leave} kind="ghost" onPress={onLeave} />
        </View>
      </View>
    </Modal>
  );
}

const makeStyles = (p: Palette) =>
  StyleSheet.create({
    overlay: { flex: 1, backgroundColor: p.overlay },
    sheet: {
      backgroundColor: p.card, padding: spacing.xl, gap: spacing.md, alignItems: 'center',
      borderTopLeftRadius: sz(24), borderTopRightRadius: sz(24),
    },
    title: { fontSize: typography.title, fontFamily: fonts.title, color: p.text, textAlign: 'center' },
    body: { fontSize: typography.body, fontFamily: fonts.regular, color: p.textMuted, textAlign: 'center' },
    buttons: { alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.sm },
  });
