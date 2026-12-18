// src/data/dream-repository.ts
// Toutes les opérations sur les rêves : création, lecture, modification,
// suppression et recherche (mots-clés, type, tonalité, tag).
// Les écrans n'écrivent jamais de SQL eux-mêmes.

import { randomUUID } from 'expo-crypto';
import type { SQLiteDatabase } from 'expo-sqlite';

import { normalizeLabel } from '@/lib/text';
import type { Dream, DreamInput, DreamType, Tag, Tone } from '@/types/dream';

/** Critères de recherche ; un critère absent n'est pas filtré. */
export type DreamFilters = {
  query?: string; // mots-clés : cherchés dans le récit, les personnages et les tags
  type?: DreamType; // uniquement ce type de rêve
  tone?: Tone; // uniquement cette tonalité
  tagId?: string; // uniquement les rêves qui portent ce tag
};

/** Une ligne de la table `dreams`, avec ses tags agrégés en JSON. */
type DreamRow = {
  id: string;
  text: string;
  dream_date: string;
  type: DreamType;
  tone: Tone;
  clarity: number;
  characters: string;
  tags: string;
  created_at: string;
  updated_at: string;
};

function rowToDream(row: DreamRow): Dream {
  return {
    id: row.id,
    text: row.text,
    dreamDate: row.dream_date,
    type: row.type,
    tone: row.tone,
    clarity: row.clarity,
    characters: JSON.parse(row.characters) as string[],
    // LEFT JOIN : un rêve sans tag renvoie [{ id: null }] → on le filtre, puis on trie
    tags: (JSON.parse(row.tags) as (Tag | { id: null })[])
      .filter((tag): tag is Tag => tag.id !== null)
      .sort((a, b) => a.label.localeCompare(b.label, 'fr')),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/** Texte « à plat » utilisé par la recherche par mots-clés. */
function buildSearchText(input: DreamInput): string {
  return normalizeLabel([input.text, ...input.characters, ...input.tags].join(' '));
}

/**
 * Retrouve ou crée chaque tag. La colonne `normalized` est UNIQUE :
 * c'est la base de données qui garantit qu'un même tag n'existe qu'une fois.
 */
async function findOrCreateTags(db: SQLiteDatabase, labels: string[]): Promise<Tag[]> {
  const tags: Tag[] = [];
  for (const label of labels) {
    const normalized = normalizeLabel(label);
    if (!normalized) continue;

    // INSERT … ON CONFLICT DO NOTHING : n'insère que si le tag n'existe pas encore
    await db.runAsync(
      'INSERT INTO tags (id, label, normalized) VALUES (?, ?, ?) ON CONFLICT(normalized) DO NOTHING',
      randomUUID(),
      label.trim(),
      normalized,
    );
    const tag = await db.getFirstAsync<Tag>(
      'SELECT id, label FROM tags WHERE normalized = ?',
      normalized,
    );
    if (tag && !tags.some((t) => t.id === tag.id)) tags.push(tag);
  }
  return tags;
}

async function linkTags(db: SQLiteDatabase, dreamId: string, labels: string[]): Promise<void> {
  await db.runAsync('DELETE FROM dream_tags WHERE dream_id = ?', dreamId);
  for (const tag of await findOrCreateTags(db, labels)) {
    await db.runAsync('INSERT INTO dream_tags (dream_id, tag_id) VALUES (?, ?)', dreamId, tag.id);
  }
}

const SELECT_DREAMS = `
  SELECT d.*,
         json_group_array(json_object('id', t.id, 'label', t.label)) AS tags
  FROM dreams d
  LEFT JOIN dream_tags dt ON dt.dream_id = d.id
  LEFT JOIN tags t ON t.id = dt.tag_id`;

/** Recherche les rêves selon les filtres, du plus récent au plus ancien. */
export async function searchDreams(db: SQLiteDatabase, filters: DreamFilters = {}): Promise<Dream[]> {
  const where: string[] = [];
  const params: string[] = [];

  // Chaque mot saisi doit apparaître (ET logique), sans tenir compte des accents
  for (const word of normalizeLabel(filters.query ?? '').split(' ').filter(Boolean)) {
    where.push('d.search_text LIKE ?');
    params.push(`%${word}%`);
  }
  if (filters.type) {
    where.push('d.type = ?');
    params.push(filters.type);
  }
  if (filters.tone) {
    where.push('d.tone = ?');
    params.push(filters.tone);
  }
  if (filters.tagId) {
    // Sous-requête plutôt que « t.id = ? » : filtrer sur la jointure ne garderait
    // que ce tag dans json_group_array, et les autres tags du rêve disparaîtraient.
    where.push('d.id IN (SELECT dream_id FROM dream_tags WHERE tag_id = ?)');
    params.push(filters.tagId);
  }

  const sql = `${SELECT_DREAMS}
    ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    GROUP BY d.id
    ORDER BY d.dream_date DESC, d.created_at DESC`;

  const rows = await db.getAllAsync<DreamRow>(sql, params);
  return rows.map(rowToDream);
}

/**
 * Les tags utilisés par au moins un rêve, triés par libellé.
 * La jointure avec dream_tags écarte les tags orphelins (rêves supprimés).
 */
export async function listTags(db: SQLiteDatabase): Promise<Tag[]> {
  const tags = await db.getAllAsync<Tag>(
    `SELECT DISTINCT t.id, t.label
       FROM tags t
       JOIN dream_tags dt ON dt.tag_id = t.id`,
  );
  // Tri en JavaScript : localeCompare range correctement les accents (« école » avec « e »).
  return tags.sort((a, b) => a.label.localeCompare(b.label, 'fr'));
}

export async function getDream(db: SQLiteDatabase, id: string): Promise<Dream | null> {
  const row = await db.getFirstAsync<DreamRow>(`${SELECT_DREAMS} WHERE d.id = ? GROUP BY d.id`, id);
  return row ? rowToDream(row) : null;
}

export async function createDream(db: SQLiteDatabase, input: DreamInput): Promise<string> {
  const id = randomUUID();
  const now = new Date().toISOString();
  // Transaction : soit tout est enregistré (rêve + tags), soit rien.
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO dreams (id, text, dream_date, type, tone, clarity, characters, search_text, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      input.text,
      input.dreamDate,
      input.type,
      input.tone,
      input.clarity,
      JSON.stringify(input.characters),
      buildSearchText(input),
      now,
      now,
    );
    await linkTags(db, id, input.tags);
  });
  return id;
}

/**
 * Modifie un rêve existant et ses tags.
 * Transaction : si une étape échoue, rien n'est modifié (pas de rêve à moitié à jour).
 */
export async function updateDream(
  db: SQLiteDatabase,
  id: string,
  input: DreamInput,
): Promise<void> {
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE dreams
          SET text = ?, dream_date = ?, type = ?, tone = ?, clarity = ?,
              characters = ?, search_text = ?, updated_at = ?
        WHERE id = ?`,
      input.text,
      input.dreamDate,
      input.type,
      input.tone,
      input.clarity,
      JSON.stringify(input.characters),
      buildSearchText(input),
      now,
      id,
    );
    // Supprime les anciennes liaisons puis recrée les nouvelles
    await linkTags(db, id, input.tags);
  });
}

/**
 * Supprime un rêve. Ses lignes dans `dream_tags` partent avec lui
 * (ON DELETE CASCADE) ; les tags eux-mêmes restent dans la table `tags`.
 */
export async function deleteDream(db: SQLiteDatabase, id: string): Promise<void> {
  await db.runAsync('DELETE FROM dreams WHERE id = ?', id);
}

/**
 * Convertit un Dream (tags = objets) en DreamInput (tags = textes)
 * pour pré-remplir le formulaire de modification.
 */
export function dreamToInput(dream: Dream): DreamInput {
  return {
    text: dream.text,
    dreamDate: dream.dreamDate,
    type: dream.type,
    tone: dream.tone,
    clarity: dream.clarity,
    characters: dream.characters,
    tags: dream.tags.map((tag) => tag.label),
  };
}
