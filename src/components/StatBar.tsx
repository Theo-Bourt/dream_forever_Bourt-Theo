// src/components/StatBar.tsx
// Une ligne de graphique : un libellé, une valeur et une barre proportionnelle,
// construite avec de simples View (aucune bibliothèque de graphiques).

import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  label: string;
  /** Texte affiché à droite, par exemple « 3 (60 %) ». */
  valueLabel: string;
  /** Part remplie de la barre, entre 0 et 1. */
  ratio: number;
};

export function StatBar({ label, valueLabel, ratio }: Props) {
  const theme = useTheme();

  return (
    <View style={styles.container} accessible accessibilityLabel={`${label} : ${valueLabel}`}>
      <View style={styles.labels}>
        <Text style={[styles.label, { color: theme.text }]} numberOfLines={1}>
          {label}
        </Text>
        <Text style={[styles.value, { color: theme.textSecondary }]}>{valueLabel}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: theme.backgroundSelected }]}>
        <View
          style={[styles.fill, { backgroundColor: theme.accent, width: `${Math.round(ratio * 100)}%` }]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 4 },
  labels: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  label: { fontSize: 15, flexShrink: 1 },
  value: { fontSize: 15 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
});
