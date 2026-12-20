// src/components/DreamList.tsx
// Liste des rêves avec FlatList, le composant de liste de React Native :
// il n'affiche que les lignes visibles et gère le « tirer pour rafraîchir ».

import type { ReactElement } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';
import { formatDate } from '@/lib/text';
import { DREAM_TYPE_LABELS, type Dream } from '@/types/dream';

type Props = {
  dreams: Dream[];
  /** Optionnel : action au toucher d'un rêve (ex. ouvrir l'écran de modification). */
  onPressDream?: (dream: Dream) => void;
  /** Optionnel : « tirer pour rafraîchir ». */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Optionnel : message affiché quand la liste est vide. */
  emptyMessage?: string;
  /** Optionnel : élément affiché avant la première ligne (il défile avec la liste). */
  header?: ReactElement;
};

/** Résumé affiché sous le récit : « 2 déc. 2026 · Lucide · #vol #ville » */
function summary(dream: Dream): string {
  const tags = dream.tags.map((tag) => `#${tag.label}`).join(' ');
  return `${formatDate(dream.dreamDate)} · ${DREAM_TYPE_LABELS[dream.type]} · ${tags}`;
}

export default function DreamList({
  dreams,
  onPressDream,
  refreshing = false,
  onRefresh,
  emptyMessage = 'Aucun rêve pour le moment.',
  header,
}: Props) {
  const theme = useTheme();

  return (
    <FlatList
      data={dreams}
      keyExtractor={(dream) => dream.id}
      refreshing={refreshing}
      onRefresh={onRefresh}
      style={styles.list}
      contentContainerStyle={styles.content}
      ListHeaderComponent={header}
      ListHeaderComponentStyle={styles.header}
      ListEmptyComponent={
        <Text style={[styles.empty, { color: theme.textSecondary }]}>
          {emptyMessage}
        </Text>
      }
      renderItem={({ item }) => (
        <Pressable
          onPress={onPressDream ? () => onPressDream(item) : undefined}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? theme.backgroundSelected : theme.backgroundElement },
          ]}>
          <Text style={[styles.title, { color: theme.text }]} numberOfLines={2}>
            {item.text}
          </Text>
          <Text style={[styles.summary, { color: theme.textSecondary }]}>{summary(item)}</Text>
        </Pressable>
      )}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1 }, // prend la place restante sous les filtres, pour pouvoir défiler
  content: { padding: 16 },
  header: { marginBottom: 8 },
  row: { padding: 12, borderRadius: 12, gap: 4 },
  title: { fontSize: 16, fontWeight: '500' },
  summary: { fontSize: 13 },
  separator: { height: 8 },
  empty: { textAlign: 'center', marginTop: 32 },
});
