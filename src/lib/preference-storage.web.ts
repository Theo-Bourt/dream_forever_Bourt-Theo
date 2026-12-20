// src/lib/preference-storage.web.ts
// Version web des préférences : le localStorage du navigateur. kv-store y ouvre un second
// fichier SQLite, qui peut rester verrouillé quand on recharge la page.

export async function readPreference(key: string): Promise<string | null> {
  return localStorage.getItem(key);
}

export async function writePreference(key: string, value: string): Promise<void> {
  localStorage.setItem(key, value);
}
