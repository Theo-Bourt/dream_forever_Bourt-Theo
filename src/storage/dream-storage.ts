// src/storage/dream-storage.ts
// Stockage local des rêves avec expo-sqlite/kv-store.
// kv-store a la même API qu'AsyncStorage (getItem / setItem) mais il est
// inclus dans Expo Go. Les données restent dans le téléphone (pas de serveur).

import Storage from 'expo-sqlite/kv-store';
import { randomUUID } from 'expo-crypto';

import { normalizeLabel } from '@/lib/text';
import type { Dream, DreamInput, Tag } from '@/types/dream';

const DREAMS_KEY = 'dreams';
const TAGS_KEY = 'tags';

/** Index des tags : libellé normalisé → tag. Ex. { "reve lucide": { id, label } } */
type TagIndex = Record<string, Tag>;

/** Lit une valeur JSON ; renvoie `fallback` si la clé n'existe pas encore. */
async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await Storage.getItem(key);
  return raw ? (JSON.parse(raw) as T) : fallback;
}

async function writeJson(key: string, value: unknown): Promise<void> {
  await Storage.setItem(key, JSON.stringify(value));
}

/**
 * Retrouve les tags existants ou les crée.
 * - « Rêve », « #reve » et « REVE » désignent le même tag (comparaison normalisée).
 * - Les libellés vides sont ignorés, les doublons fusionnés.
 * - Recherche directe dans un index au lieu de parcourir tous les rêves.
 */
export async function findOrCreateTags(labels: string[]): Promise<Tag[]> {
  const index = await readJson<TagIndex>(TAGS_KEY, {});
  const result: Tag[] = [];
  let changed = false;

  for (const label of labels) {
    const key = normalizeLabel(label);
    if (!key) continue; // libellé vide → ignoré
    if (result.some((tag) => normalizeLabel(tag.label) === key)) continue; // doublon

    let tag = index[key];
    if (!tag) {
      tag = { id: randomUUID(), label: label.trim().replace(/^#+/, '') };
      index[key] = tag;
      changed = true;
    }
    result.push(tag);
  }

  if (changed) await writeJson(TAGS_KEY, index);
  return result;
}

/** Tous les rêves, du plus récent au plus ancien. */
export async function listDreams(): Promise<Dream[]> {
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  return dreams.sort((a, b) => b.dreamDate.localeCompare(a.dreamDate));
}

/** Enregistre un nouveau rêve et le renvoie. */
export async function addDream(input: DreamInput): Promise<Dream> {
  const now = new Date().toISOString();
  const dream: Dream = {
    ...input,
    id: randomUUID(),
    tags: await findOrCreateTags(input.tags),
    createdAt: now,
    updatedAt: now,
  };
  const dreams = await readJson<Dream[]>(DREAMS_KEY, []);
  await writeJson(DREAMS_KEY, [...dreams, dream]);
  return dream;
}
