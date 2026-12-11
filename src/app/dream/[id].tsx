import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import type { Dream } from '@/types/dream';

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const [dream, setDream] = useState<Dream | null | undefined>(undefined);

  useEffect(() => {
    getDream(db, id).then(setDream).catch(console.error);
  }, [db, id]);

  if (dream === undefined) return <Screen><ActivityIndicator /></Screen>;
  if (dream === null) return <Screen><Text>Rêve introuvable.</Text></Screen>;

  return (
    <Screen>
      <DreamForm
        initialValue={dreamToInput(dream)}
        submitLabel="Mettre à jour"
        onSubmit={async (input) => {
          await updateDream(db, id, input);
          router.back();
        }}
      />
    </Screen>
  );
}