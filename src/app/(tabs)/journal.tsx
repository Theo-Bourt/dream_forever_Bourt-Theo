// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés.

import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
import { listDreams } from '@/storage/dream-storage';
import type { Dream } from '@/types/dream';

export default function JournalScreen() {
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      setDreams(await listDreams());
    } catch (error) {
      console.error(error);
    }
  }, []);

  // useFocusEffect : recharge la liste à chaque fois que l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet).
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamList
        dreams={dreams}
        refreshing={refreshing}
        onRefresh={async () => {
          setRefreshing(true);
          await load();
          setRefreshing(false);
        }}
      />
    </Screen>
  );
}
