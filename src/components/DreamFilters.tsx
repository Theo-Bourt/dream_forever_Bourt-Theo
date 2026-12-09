// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal.
// Fichier fourni partiellement : la recherche par mots-clés est fournie,
// les filtres par type, par tonalité et par tag sont à ajouter.

import { Column, Host, TextInput, useNativeState } from '@expo/ui';

import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: Filters;
  onChange: (filters: Filters) => void;
};

export default function DreamFilters({ value, onChange }: Props) {
  const theme = useTheme();
  const query = useNativeState(value.query ?? '');

  return (
    <Host
      matchContents={{ vertical: true }}
      colorScheme={theme.scheme}
      style={{ width: '100%', padding: 16 }}>
      <Column spacing={8} style={{ width: '100%' }}>
        {/* Chaque frappe met à jour les filtres : le Journal relance alors la recherche. */}
        <TextInput
          value={query}
          onChangeText={(text) => onChange({ ...value, query: text })}
          placeholder="Rechercher : mot-clé, personnage, tag…"
          accessibilityLabel="Rechercher"
          autoCapitalize="none"
          style={{ width: '100%' }}
        />

        {/* À compléter : un Picker par filtre (type, tonalité, tag), avec une option « Tous ». */}
      </Column>
    </Host>
  );
}
