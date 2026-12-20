// src/components/DreamForm.tsx
// Formulaire de saisie d'un rêve, construit avec les composants universels d'Expo UI
// (Jetpack Compose sur Android, SwiftUI sur iOS, HTML sur le web).
// Réutilisable : création (valeurs vides) et modification (valeurs initiales).

import {
  Button,
  Column,
  Host,
  Picker,
  Row,
  Slider,
  Text,
  TextInput,
  useNativeState,
} from '@expo/ui';
import { type ReactNode, useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { DateField } from '@/components/DateField';
import { useTheme } from '@/hooks/use-theme';
import { splitList } from '@/lib/text';
import {
  DREAM_TYPE_LABELS,
  DREAM_TYPES,
  type DreamInput,
  type DreamType,
  emptyDreamInput,
  TONE_LABELS,
  TONES,
  type Tone,
} from '@/types/dream';

type Props = {
  initialValue?: DreamInput;
  submitLabel?: string;
  /** Appelé avec les données validées. Le formulaire attend la fin de l'enregistrement. */
  onSubmit: (input: DreamInput) => Promise<void>;
  /** Optionnel : contenu affiché sous le formulaire, qui défile avec lui (ex. suppression). */
  children?: ReactNode;
};

export default function DreamForm({
  initialValue = emptyDreamInput(),
  submitLabel = 'Enregistrer',
  onSubmit,
  children,
}: Props) {
  const theme = useTheme();

  // Les champs texte d'Expo UI utilisent un « état natif » créé avec useNativeState.
  const text = useNativeState(initialValue.text);
  const characters = useNativeState(initialValue.characters.join(', '));
  const tags = useNativeState(initialValue.tags.join(', '));

  // Les autres champs utilisent un useState classique.
  const [dreamDate, setDreamDate] = useState(initialValue.dreamDate);
  const [type, setType] = useState<DreamType>(initialValue.type);
  const [tone, setTone] = useState<Tone>(initialValue.tone);
  const [clarity, setClarity] = useState(initialValue.clarity);

  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => {
    const empty = emptyDreamInput();
    text.set(empty.text);
    characters.set('');
    tags.set('');
    setDreamDate(empty.dreamDate);
    setType(empty.type);
    setTone(empty.tone);
    setClarity(empty.clarity);
  };

  const handleSubmit = async () => {
    const input: DreamInput = {
      text: text.get().trim(),
      dreamDate,
      type,
      tone,
      clarity,
      characters: splitList(characters.get()),
      tags: splitList(tags.get()),
    };

    // Validation simple avant l'enregistrement
    if (!input.text) return setError('Décris ton rêve avant de l’enregistrer.');
    if (input.tags.length < 2) return setError('Ajoute au moins 2 tags, séparés par des virgules.');

    setError(null);
    setSaving(true);
    try {
      await onSubmit(input);
      if (!initialValue.text) reset(); // en création, on vide le formulaire
    } catch (e) {
      console.error(e);
      setError('L’enregistrement a échoué. Réessaie.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={12} style={{ width: '100%' }}>
          <Text textStyle={{ fontWeight: 'bold' }}>Récit</Text>
          <TextInput
            value={text}
            placeholder="Je me trouvais dans…"
            accessibilityLabel="Récit du rêve"
            multiline
            numberOfLines={5}
            style={{ width: '100%' }}
          />
        </Column>
      </Host>

      {/* Le sélecteur de date gère son propre Host (voir DateField.tsx). */}
      <DateField value={dreamDate} onChange={setDreamDate} />

      <Host matchContents={{ vertical: true }} colorScheme={theme.scheme} style={{ width: '100%' }}>
        <Column spacing={16} style={{ width: '100%' }}>
          <Row alignment="center" spacing={12}>
            <Text>Type</Text>
            <Picker selectedValue={type} onValueChange={setType} accessibilityLabel="Type de rêve">
              {DREAM_TYPES.map((value) => (
                <Picker.Item key={value} label={DREAM_TYPE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Row alignment="center" spacing={12}>
            <Text>Tonalité</Text>
            <Picker selectedValue={tone} onValueChange={setTone} accessibilityLabel="Tonalité">
              {TONES.map((value) => (
                <Picker.Item key={value} label={TONE_LABELS[value]} value={value} />
              ))}
            </Picker>
          </Row>

          <Column spacing={4}>
            <Text>{`Clarté : ${clarity} / 5`}</Text>
            <Slider
              value={clarity}
              min={1}
              max={5}
              step={1}
              onValueChange={(value) => setClarity(Math.round(value))}
            />
          </Column>

          <TextInput
            value={characters}
            placeholder="Personnages (séparés par des virgules)"
            accessibilityLabel="Personnages"
            style={{ width: '100%' }}
          />
          <TextInput
            value={tags}
            placeholder="Tags : vol, océan, école… (au moins 2)"
            accessibilityLabel="Tags"
            autoCapitalize="none"
            style={{ width: '100%' }}
          />

          {error ? <Text textStyle={{ color: theme.error }}>{error}</Text> : null}

          <Button
            label={saving ? 'Enregistrement…' : submitLabel}
            onPress={handleSubmit}
            disabled={saving}
          />
        </Column>
      </Host>

      {children}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
});
