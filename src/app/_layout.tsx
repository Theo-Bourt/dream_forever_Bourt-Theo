// src/app/_layout.tsx
// Layout racine : charge le thème, ouvre la base SQLite puis affiche la pile de navigation.

import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';

import { DATABASE_NAME, migrateDatabase } from '@/data/database';
import { ThemePreferenceProvider } from '@/hooks/theme-preference';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function RootLayout() {
  return (
    <ThemePreferenceProvider>
      {/* SQLiteProvider ouvre la base et exécute les migrations avant d'afficher l'app.
          Chaque écran récupère ensuite la base avec useSQLiteContext(). */}
      <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrateDatabase}>
        <RootNavigator />
      </SQLiteProvider>
    </ThemePreferenceProvider>
  );
}

/** Séparé de RootLayout : useColorScheme doit être appelé sous ThemePreferenceProvider. */
function RootNavigator() {
  const colorScheme = useColorScheme();

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      {/* Heure et batterie en clair sur fond sombre, et inversement */}
      <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="dream/[id]" options={{ title: 'Modifier le rêve' }} />
      </Stack>
    </ThemeProvider>
  );
}
