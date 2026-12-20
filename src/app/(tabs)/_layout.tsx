// src/app/(tabs)/_layout.tsx
// Barre d'onglets native : Material 3 sur Android, barre système sur iOS.
// Chaque <NativeTabs.Trigger name="..."> correspond à un fichier du dossier (tabs).

import { NativeTabs } from 'expo-router/native-tabs';

export default function TabsLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Nouveau rêve</NativeTabs.Trigger.Label>
        {/* sf = SF Symbols (iOS), md = Material Symbols (Android) */}
        <NativeTabs.Trigger.Icon sf="square.and.pencil" md="edit_note" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="journal">
        <NativeTabs.Trigger.Label>Journal</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="book" md="auto_stories" />
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="stats">
        <NativeTabs.Trigger.Label>Statistiques</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar" md="bar_chart" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
