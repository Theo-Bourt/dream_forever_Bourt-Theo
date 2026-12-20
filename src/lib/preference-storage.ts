// src/lib/preference-storage.ts
// Lecture et écriture des préférences sur Android et iOS, avec expo-sqlite/kv-store.
// La version web est dans preference-storage.web.ts : Metro choisit le bon fichier.

import Storage from 'expo-sqlite/kv-store';

export async function readPreference(key: string): Promise<string | null> {
  return Storage.getItem(key);
}

export async function writePreference(key: string, value: string): Promise<void> {
  await Storage.setItem(key, value);
}
