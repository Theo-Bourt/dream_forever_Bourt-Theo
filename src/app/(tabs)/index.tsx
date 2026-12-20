// src/app/(tabs)/index.tsx
// Onglet « Nouveau rêve » : le formulaire de saisie.

import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { createDream } from '@/data/dream-repository';


export default function NewDreamScreen() {
  const db = useSQLiteContext();

  return (
    <Screen title="Nouveau rêve">
      <DreamForm
        onSubmit={async (input) => {
          await createDream(db, input);
          router.navigate('/journal'); // affiche le journal après l'enregistrement
        }}
      />
    </Screen>
  );
}
