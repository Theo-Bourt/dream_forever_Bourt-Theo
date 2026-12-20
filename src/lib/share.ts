// src/lib/share.ts
// Export des rêves en texte et ouverture de la feuille de partage du système
// (messages, e-mail, notes…) avec l'API Share de React Native.

import { Share } from 'react-native';

import { formatDate } from '@/lib/text';
import { DREAM_TYPE_LABELS, TONE_LABELS, type Dream } from '@/types/dream';

/** Met un rêve en forme de texte lisible. Les listes vides ne sont pas affichées. */
export function dreamToText(dream: Dream): string {
  const lines = [
    `Rêve du ${formatDate(dream.dreamDate)}`,
    `${DREAM_TYPE_LABELS[dream.type]} · Tonalité ${TONE_LABELS[dream.tone].toLowerCase()} · Clarté ${dream.clarity}/5`,
    '',
    dream.text,
  ];
  if (dream.characters.length > 0) lines.push('', `Personnages : ${dream.characters.join(', ')}`);
  if (dream.tags.length > 0) lines.push('', dream.tags.map((tag) => `#${tag.label}`).join(' '));
  return lines.join('\n');
}

/**
 * Partage un ou plusieurs rêves. Fermer la feuille de partage n'est pas une erreur.
 * La promesse échoue si le partage n'est pas disponible (certains navigateurs).
 */
export async function shareDreams(dreams: Dream[]): Promise<void> {
  const title = dreams.length > 1 ? `Journal de rêves (${dreams.length} rêves)` : 'Mon rêve';
  const body = dreams.map(dreamToText).join('\n\n----------\n\n');
  const message = dreams.length > 1 ? `${title}\n\n${body}` : body;
  try {
    await Share.share({ title, message });
  } catch (error) {
    // Sur le web, une annulation par l'utilisateur est signalée par une AbortError.
    if (error instanceof Error && error.name === 'AbortError') return;
    throw error;
  }
}
