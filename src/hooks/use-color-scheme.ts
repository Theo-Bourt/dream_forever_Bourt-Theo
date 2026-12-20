// src/hooks/use-color-scheme.ts
// Renvoie le thème affiché : celui choisi dans l'application, sinon celui du téléphone.

import { useThemePreference } from '@/hooks/theme-preference';

export function useColorScheme(): 'light' | 'dark' {
  return useThemePreference().scheme;
}
