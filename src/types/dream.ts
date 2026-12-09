// src/types/dream.ts
// Modèle de données du journal de rêves, partagé par toute l'application.

/** Types de rêve possibles. `as const` permet d'en déduire un type TypeScript. */
export const DREAM_TYPES = ['ordinaire', 'lucide', 'cauchemar', 'recurrent'] as const;
export type DreamType = (typeof DREAM_TYPES)[number];

export const DREAM_TYPE_LABELS: Record<DreamType, string> = {
  ordinaire: 'Ordinaire',
  lucide: 'Lucide',
  cauchemar: 'Cauchemar',
  recurrent: 'Récurrent',
};

/** Tonalité globale du rêve. */
export const TONES = ['positive', 'neutre', 'negative'] as const;
export type Tone = (typeof TONES)[number];

export const TONE_LABELS: Record<Tone, string> = {
  positive: 'Positive',
  neutre: 'Neutre',
  negative: 'Négative',
};

/** Un tag (mot-clé) possède un identifiant stable, réutilisé d'un rêve à l'autre. */
export type Tag = {
  id: string;
  label: string;
};

/** Un rêve tel qu'il est stocké et affiché. */
export type Dream = {
  id: string;
  text: string; // récit du rêve
  dreamDate: string; // date de la nuit du rêve (format ISO)
  type: DreamType;
  tone: Tone;
  clarity: number; // clarté de 1 (flou) à 5 (très net)
  characters: string[]; // personnages présents
  tags: Tag[];
  createdAt: string;
  updatedAt: string;
};

/** Ce que l'utilisateur saisit dans le formulaire : les tags sont de simples textes. */
export type DreamInput = Omit<Dream, 'id' | 'tags' | 'createdAt' | 'updatedAt'> & {
  tags: string[];
};

/** Valeurs par défaut d'un nouveau rêve. */
export function emptyDreamInput(): DreamInput {
  return {
    text: '',
    dreamDate: new Date().toISOString(),
    type: 'ordinaire',
    tone: 'neutre',
    clarity: 3,
    characters: [],
    tags: [],
  };
}
