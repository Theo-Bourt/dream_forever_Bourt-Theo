// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés, avec recherche et partage.

import { Button, Host } from '@expo/ui';
import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
// Le composant et le type s'appellent tous les deux DreamFilters : on renomme le type.
import { listTags, searchDreams, type DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { shareDreams } from '@/lib/share';
import type { Dream, Tag } from '@/types/dream';

export default function JournalScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasFilters = Boolean(filters.query?.trim() || filters.type || filters.tone || filters.tagId);

  // filters dans les dépendances : quand il change, useCallback crée une nouvelle
  // fonction load, et useFocusEffect (qui dépend de load) relance la recherche.
  const load = useCallback(async () => {
    try {
      // Les tags sont rechargés aussi : un ajout ou une suppression peut les changer.
      const [foundDreams, usedTags] = await Promise.all([
        searchDreams(db, filters),
        listTags(db),
      ]);
      setTags(usedTags);
      // Le tag filtré n'est plus utilisé (rêve supprimé) : on retire ce filtre,
      // ce qui relance la recherche sans lui.
      if (filters.tagId && !usedTags.some((tag) => tag.id === filters.tagId)) {
        setFilters({ ...filters, tagId: undefined });
        return;
      }
      setDreams(foundDreams);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Le chargement des rêves a échoué.');
    }
  }, [db, filters]);

  // useFocusEffect : recharge la liste quand l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet) et quand load change.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  // Partage les rêves affichés : tout le journal, ou seulement le résultat des filtres.
  const handleShare = async () => {
    try {
      await shareDreams(dreams);
      setError(null);
    } catch (e) {
      console.error(e);
      setError('Le partage a échoué sur cet appareil.');
    }
  };

  return (
    <Screen title="Journal">
      <DreamFilters value={filters} onChange={setFilters} tags={tags} />
      {error ? <Text style={[styles.error, { color: theme.error }]}>{error}</Text> : null}
      <DreamList
        dreams={dreams}
        emptyMessage={
          hasFilters ? 'Aucun rêve ne correspond à cette recherche.' : 'Aucun rêve pour le moment.'
        }
        header={
          dreams.length > 0 ? (
            <Host
              matchContents={{ vertical: true }}
              colorScheme={theme.scheme}
              style={{ width: '100%' }}>
              <Button
                variant="outlined"
                label={hasFilters ? `Partager le résultat (${dreams.length})` : 'Partager tout le journal'}
                onPress={handleShare}
              />
            </Host>
          ) : undefined
        }
        onPressDream={(dream) =>
          router.push({ pathname: '/dream/[id]', params: { id: dream.id } })
        }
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

const styles = StyleSheet.create({
  error: { paddingHorizontal: 16 },
});
