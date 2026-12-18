// src/app/(tabs)/journal.tsx
// Onglet « Journal » : la liste des rêves enregistrés, avec recherche.

import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';

import DreamFilters from '@/components/DreamFilters';
import DreamList from '@/components/DreamList';
import { Screen } from '@/components/Screen';
// Le composant et le type s'appellent tous les deux DreamFilters : on renomme le type.
import { listTags, searchDreams, type DreamFilters as Filters } from '@/data/dream-repository';
import type { Dream, Tag } from '@/types/dream';

export default function JournalScreen() {
  const db = useSQLiteContext();
  const [dreams, setDreams] = useState<Dream[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [filters, setFilters] = useState<Filters>({});
  const [refreshing, setRefreshing] = useState(false);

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
    } catch (error) {
      console.error(error);
    }
  }, [db, filters]);

  // useFocusEffect : recharge la liste quand l'onglet redevient visible
  // (par exemple après l'ajout d'un rêve dans l'autre onglet) et quand load change.
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  return (
    <Screen>
      <DreamFilters value={filters} onChange={setFilters} tags={tags} />
      <DreamList
        dreams={dreams}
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
