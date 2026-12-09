// src/components/Screen.tsx
// Conteneur commun aux écrans des onglets.
// - Sur mobile : respecte la zone sûre (encoche, barre d'état).
// - Sur le web : la barre d'onglets flotte en haut de la page, on laisse donc de la place.

import type { ReactNode } from 'react';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/hooks/use-theme';

export function Screen({ children }: { children: ReactNode }) {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={{
        flex: 1,
        backgroundColor: theme.background,
        paddingTop: Platform.OS === 'web' ? 72 : 0,
      }}>
      {children}
    </SafeAreaView>
  );
}
