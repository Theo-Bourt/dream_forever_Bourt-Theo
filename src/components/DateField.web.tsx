// src/components/DateField.web.tsx
// Version web du sélecteur de date : le champ <input type="date"> du navigateur.

import { StyleSheet, Text, View } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

type Props = {
  value: string; // date ISO
  onChange: (iso: string) => void;
};

export function DateField({ value, onChange }: Props) {
  const theme = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.label, { color: theme.text }]}>Date du rêve</Text>
      <input
        type="date"
        aria-label="Date du rêve"
        value={value.slice(0, 10)}
        max={new Date().toISOString().slice(0, 10)}
        onChange={(event) => {
          if (event.target.value) onChange(new Date(event.target.value).toISOString());
        }}
        style={{ fontSize: 16, padding: 6, colorScheme: theme.scheme }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { fontSize: 16 },
});
