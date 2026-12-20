// src/app/(tabs)/stats.tsx
// Onglet « Statistiques » : répartition par type et tonalité, tags les plus
// fréquents et part des rêves lucides dans le temps.

import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { type ReactNode, useCallback, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/Screen';
import { StatBar } from '@/components/StatBar';
import { type DreamStats, getStats } from '@/data/dream-repository';
import { useTheme } from '@/hooks/use-theme';
import { DREAM_TYPE_LABELS, DREAM_TYPES, TONE_LABELS, TONES } from '@/types/dream';

/** « 2026-12 » → « décembre 2026 ». */
function formatMonth(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString('fr-FR', {
    month: 'long',
    year: 'numeric',
  });
}

/** « 3 (60 %) » : un nombre et sa part dans le total. */
function countLabel(count: number, total: number): string {
  return `${count} (${Math.round((count / total) * 100)} %)`;
}

/** Bloc titré qui regroupe les barres d'un même graphique. */
function Section({ title, children }: { title: string; children: ReactNode }) {
  const theme = useTheme();
  return (
    <View style={[styles.section, { backgroundColor: theme.backgroundElement }]}>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>{title}</Text>
      {children}
    </View>
  );
}

export default function StatsScreen() {
  const db = useSQLiteContext();
  const theme = useTheme();
  const [stats, setStats] = useState<DreamStats | null>(null);
  const [error, setError] = useState(false);

  // Recalcule les chiffres à chaque fois que l'onglet redevient visible.
  useFocusEffect(
    useCallback(() => {
      getStats(db)
        .then((result) => {
          setStats(result);
          setError(false);
        })
        .catch((e) => {
          console.error(e);
          setError(true);
        });
    }, [db]),
  );

  if (error) {
    return (
      <Screen title="Statistiques">
        <Text style={[styles.message, { color: theme.error }]}>
          Le calcul des statistiques a échoué.
        </Text>
      </Screen>
    );
  }
  if (!stats) {
    return (
      <Screen title="Statistiques">
        <ActivityIndicator />
      </Screen>
    );
  }
  if (stats.total === 0) {
    return (
      <Screen title="Statistiques">
        <Text style={[styles.message, { color: theme.textSecondary }]}>
          Enregistre un premier rêve pour voir tes statistiques.
        </Text>
      </Screen>
    );
  }

  const { total } = stats;
  // Le tag le plus utilisé remplit toute la barre ; les autres sont proportionnels.
  const maxTagCount = stats.topTags[0]?.count ?? 1;

  return (
    <Screen title="Statistiques">
      <ScrollView contentContainerStyle={styles.content}>
        <Section title="En bref">
          <Text style={[styles.text, { color: theme.text }]}>
            {total} {total > 1 ? 'rêves enregistrés' : 'rêve enregistré'}
          </Text>
          <Text style={[styles.text, { color: theme.text }]}>
            Clarté moyenne : {stats.averageClarity.toFixed(1).replace('.', ',')} / 5
          </Text>
        </Section>

        {/* On parcourt DREAM_TYPES et non le résultat SQL, pour afficher aussi les zéros. */}
        <Section title="Par type">
          {DREAM_TYPES.map((type) => {
            const count = stats.byType.find((row) => row.type === type)?.count ?? 0;
            return (
              <StatBar
                key={type}
                label={DREAM_TYPE_LABELS[type]}
                valueLabel={countLabel(count, total)}
                ratio={count / total}
              />
            );
          })}
        </Section>

        <Section title="Par tonalité">
          {TONES.map((tone) => {
            const count = stats.byTone.find((row) => row.tone === tone)?.count ?? 0;
            return (
              <StatBar
                key={tone}
                label={TONE_LABELS[tone]}
                valueLabel={countLabel(count, total)}
                ratio={count / total}
              />
            );
          })}
        </Section>

        <Section title="Tags les plus fréquents">
          {stats.topTags.map((tag) => (
            <StatBar
              key={tag.id}
              label={`#${tag.label}`}
              valueLabel={String(tag.count)}
              ratio={tag.count / maxTagCount}
            />
          ))}
        </Section>

        <Section title="Rêves lucides par mois">
          {stats.byMonth.map(({ month, total: monthTotal, lucid }) => (
            <StatBar
              key={month}
              label={formatMonth(month)}
              valueLabel={`${lucid} sur ${monthTotal}`}
              ratio={lucid / monthTotal}
            />
          ))}
        </Section>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { padding: 16, gap: 16 },
  section: { padding: 16, borderRadius: 12, gap: 12 },
  sectionTitle: { fontSize: 17, fontWeight: '600' },
  text: { fontSize: 15 },
  message: { textAlign: 'center', marginTop: 32, paddingHorizontal: 16 },
});
