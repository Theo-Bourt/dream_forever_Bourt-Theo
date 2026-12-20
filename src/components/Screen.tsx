// src/components/Screen.tsx
// Conteneur commun aux écrans.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.
// - Avec `title` : affiche un en-tête avec le titre et le bouton de thème.

import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemeButton } from '@/components/ThemeButton';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  children: ReactNode;
  /** Titre des onglets. À omettre si l'écran a déjà l'en-tête de la pile de navigation. */
  title?: string;
};

export function Screen({ children, title }: Props) {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: theme.background,
        // Seuls les onglets (qui ont un titre) ont la barre flottante du web.
        paddingTop: Platform.OS === 'web' && title ? 72 : 0,
      }}>
      {title ? (
        <View style={styles.header}>
          <Text style={[styles.title, { color: theme.text }]} accessibilityRole="header">
            {title}
          </Text>
          <ThemeButton />
        </View>
      ) : null}
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  title: { fontSize: 24, fontWeight: 'bold' },
});
