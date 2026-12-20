import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeIcon, BookIcon, CardsIcon, PawIcon } from '../../src/components/Icons';
import { fonts, sz, typography, usePalette } from '../../src/theme';

/** Four tabs: Today (what to do now and the town), Library (words, grammar, phrases, readings and pictures from finished lessons), Cards (flashcards), Minou (progress and settings). */
export default function TabsLayout() {
  const p = usePalette();
  // A fixed height replaces the one the tab bar works out itself, so add the system bar's inset back.
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: p.primary,
        tabBarInactiveTintColor: p.textMuted,
        tabBarStyle: { backgroundColor: p.card, borderTopColor: p.border, height: sz(64) + insets.bottom, paddingTop: sz(6) },
        tabBarLabelStyle: { fontFamily: fonts.bold, fontSize: typography.small },
        sceneStyle: { backgroundColor: p.background },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Today', tabBarIcon: ({ color }) => <HomeIcon size={sz(24)} color={String(color)} /> }} />
      <Tabs.Screen name="words" options={{ title: 'Library', tabBarIcon: ({ color }) => <BookIcon size={sz(24)} color={String(color)} /> }} />
      <Tabs.Screen name="cards" options={{ title: 'Cards', tabBarIcon: ({ color }) => <CardsIcon size={sz(24)} color={String(color)} /> }} />
      <Tabs.Screen name="minou" options={{ title: 'Minou', tabBarIcon: ({ color }) => <PawIcon size={sz(24)} color={String(color)} /> }} />
    </Tabs>
  );
}
