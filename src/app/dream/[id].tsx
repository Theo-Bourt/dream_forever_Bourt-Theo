// src/app/dream/[id].tsx
// Écran « Modifier le rêve » : formulaire pré-rempli + suppression avec confirmation.

import { Button, Host, Row, Text } from '@expo/ui';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Text as RNText, View } from 'react-native';

import DreamForm from '@/components/DreamForm';
import { Screen } from '@/components/Screen';
import { deleteDream, dreamToInput, getDream, updateDream } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import type { Dream } from '@/types/dream';

export default function EditDreamScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const db = useSQLiteContext();
  const theme = useTheme();
  const [dream, setDream] = useState<Dream | null | undefined>(undefined);

  // Suppression en deux temps, sans Alert.alert :
  // 1er appui → confirming = true ; 2e appui → suppression ; « Annuler » → confirming = false.
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    getDream(db, id).then(setDream).catch(console.error);
  }, [db, id]);

  const handleDelete = async () => {
    if (!confirming) {
      setConfirming(true);
      return;
    }
    setDeleting(true);
    try {
      await deleteDream(db, id);
      router.back(); // retour au Journal, qui se recharge grâce à useFocusEffect
    } catch (error) {
      console.error(error);
      setDeleting(false);
    }
  };

  if (dream === undefined) {
    return (
      <Screen>
        <ActivityIndicator />
      </Screen>
    );
  }
  if (dream === null) {
    return (
      <Screen>
        <RNText style={{ color: theme.text, padding: 16 }}>Rêve introuvable.</RNText>
      </Screen>
    );
  }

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

      <View style={{ padding: 16 }}>
        <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
          <Row spacing={12} alignment="center">
            <Button
              variant={confirming ? 'filled' : 'outlined'}
              style={confirming ? { backgroundColor: theme.error } : { borderColor: theme.error }}
              onPress={handleDelete}
              disabled={deleting}>
              <Text textStyle={{ color: confirming ? '#ffffff' : theme.error, fontWeight: 'bold' }}>
                {deleting ? 'Suppression…' : confirming ? 'Confirmer la suppression' : 'Supprimer ce rêve'}
              </Text>
            </Button>

            {confirming && !deleting ? (
              <Button variant="text" label="Annuler" onPress={() => setConfirming(false)} />
            ) : null}
          </Row>
        </Host>
      </View>
    </Screen>
  );
}
