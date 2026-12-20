// src/components/ThemeButton.tsx
// Bouton qui change de thème. Chaque appui passe au choix suivant :
// automatique → clair → sombre → automatique.

import { Pressable, StyleSheet, Text } from 'react-native';

import { THEME_PREFERENCES, type ThemePreference, useThemePreference } from '@/hooks/theme-preference';
import { useTheme } from '@/hooks/use-theme';

const LABELS: Record<ThemePreference, string> = {
  auto: '🌗 Auto',
  light: '☀️ Clair',
  dark: '🌙 Sombre',
};

const ACCESSIBILITY_LABELS: Record<ThemePreference, string> = {
  auto: 'Thème automatique',
  light: 'Thème clair',
  dark: 'Thème sombre',
};

export function ThemeButton() {
  const theme = useTheme();
  const { preference, setPreference } = useThemePreference();

  const next =
    THEME_PREFERENCES[(THEME_PREFERENCES.indexOf(preference) + 1) % THEME_PREFERENCES.length];

  return (
    <Pressable
      onPress={() => setPreference(next)}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={ACCESSIBILITY_LABELS[preference]}
      accessibilityHint={`Passer au ${ACCESSIBILITY_LABELS[next].toLowerCase()}`}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
      ]}>
      <Text style={[styles.label, { color: theme.text }]}>{LABELS[preference]}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 16 },
  label: { fontSize: 14, fontWeight: '500' },
});
