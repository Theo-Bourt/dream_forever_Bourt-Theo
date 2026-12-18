// src/components/DreamFilters.tsx
// Barre de recherche et filtres du Journal : mots-clés, type, tonalité et tag.
// Composant « contrôlé » : il ne stocke pas les filtres lui-même, il reçoit
// leur valeur (value) et signale chaque changement au parent (onChange).

import { Column, Host, Picker, Row, Text, TextInput, useNativeState } from '@expo/ui';

import type { DreamFilters as Filters } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamType,
  type Tag,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

/** Valeur de l'option « Tous » : elle correspond à un filtre absent (undefined). */
const ALL = 'all';

type Props = {
  value: Filters;
  onChange: (filters: Filters) => void;
  /** Tags proposés dans le filtre par tag (ceux utilisés par au moins un rêve). */
  tags: Tag[];
};

export default function DreamFilters({ value, onChange, tags }: Props) {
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

        <Row alignment="center" spacing={12}>
          <Text>Type</Text>
          <Picker
            selectedValue={value.type ?? ALL}
            onValueChange={(type) =>
              onChange({ ...value, type: type === ALL ? undefined : (type as DreamType) })
            }
            accessibilityLabel="Filtrer par type">
            <Picker.Item label="Tous" value={ALL} />
            {DREAM_TYPES.map((type) => (
              <Picker.Item key={type} label={DREAM_TYPE_LABELS[type]} value={type} />
            ))}
          </Picker>
        </Row>

        <Row alignment="center" spacing={12}>
          <Text>Tonalité</Text>
          <Picker
            selectedValue={value.tone ?? ALL}
            onValueChange={(tone) =>
              onChange({ ...value, tone: tone === ALL ? undefined : (tone as Tone) })
            }
            accessibilityLabel="Filtrer par tonalité">
            <Picker.Item label="Toutes" value={ALL} />
            {TONES.map((tone) => (
              <Picker.Item key={tone} label={TONE_LABELS[tone]} value={tone} />
            ))}
          </Picker>
        </Row>

        <Row alignment="center" spacing={12}>
          <Text>Tag</Text>
          <Picker
            selectedValue={value.tagId ?? ALL}
            onValueChange={(tagId) =>
              onChange({ ...value, tagId: tagId === ALL ? undefined : tagId })
            }
            accessibilityLabel="Filtrer par tag">
            <Picker.Item label="Tous" value={ALL} />
            {tags.map((tag) => (
              <Picker.Item key={tag.id} label={`#${tag.label}`} value={tag.id} />
            ))}
          </Picker>
        </Row>
      </Column>
    </Host>
  );
}
