// src/hooks/theme-preference.tsx
// Préférence de thème choisie dans l'application : automatique (suit le téléphone),
// clair ou sombre. Elle est partagée avec un contexte React et conservée sur l'appareil.

import { createContext, type ReactNode, useContext, useEffect, useState } from 'react';
import { Appearance, Platform, useColorScheme as useSystemColorScheme } from 'react-native';

import { readPreference, writePreference } from '@/lib/preference-storage';

export const THEME_PREFERENCES = ['auto', 'light', 'dark'] as const;
export type ThemePreference = (typeof THEME_PREFERENCES)[number];

const STORAGE_KEY = 'theme-preference';

type ThemePreferenceContextValue = {
  preference: ThemePreference;
  /** Thème réellement affiché, une fois le mode automatique résolu. */
  scheme: 'light' | 'dark';
  setPreference: (preference: ThemePreference) => void;
};

const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

/** Applique aussi le choix aux éléments du système (onglets, clavier, sélecteur de date). */
function applyToSystem(preference: ThemePreference) {
  // Appearance.setColorScheme n'existe pas sur le web.
  if (Platform.OS !== 'web') Appearance.setColorScheme(preference);
}

export function ThemePreferenceProvider({ children }: { children: ReactNode }) {
  const systemScheme = useSystemColorScheme() === 'dark' ? 'dark' : 'light';
  // null : la préférence enregistrée n'est pas encore lue
  const [preference, setPreferenceState] = useState<ThemePreference | null>(null);

  useEffect(() => {
    readPreference(STORAGE_KEY)
      .catch((error) => {
        console.error(error);
        return null;
      })
      .then((stored) => {
        const saved = THEME_PREFERENCES.find((value) => value === stored) ?? 'auto';
        applyToSystem(saved);
        setPreferenceState(saved);
      });
  }, []);

  // On attend la lecture avant d'afficher, pour éviter un flash dans le mauvais thème.
  if (preference === null) return null;

  const setPreference = (next: ThemePreference) => {
    applyToSystem(next);
    setPreferenceState(next);
    // Si l'écriture échoue, le thème change quand même, mais il ne sera pas mémorisé.
    writePreference(STORAGE_KEY, next).catch(console.error);
  };

  const scheme = preference === 'auto' ? systemScheme : preference;

  return (
    <ThemePreferenceContext.Provider value={{ preference, scheme, setPreference }}>
      {children}
    </ThemePreferenceContext.Provider>
  );
}

export function useThemePreference(): ThemePreferenceContextValue {
  const value = useContext(ThemePreferenceContext);
  if (!value) throw new Error('useThemePreference doit être utilisé dans ThemePreferenceProvider.');
  return value;
}
