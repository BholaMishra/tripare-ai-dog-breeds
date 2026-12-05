import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Breed, BreedGroup } from '../types/dog';
const KEY = '@tripare/cache/v1';
export type PersistedState = {
  breeds: Record<string, Breed>;
  groups: Record<string, BreedGroup>;
  syncedAt: number | null;
};
export async function readCache(): Promise<PersistedState | null> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (
      typeof parsed === 'object' &&
      parsed !== null &&
      'breeds' in parsed &&
      'groups' in parsed
    )
      return parsed as PersistedState;
    return null;
  } catch {
    return null;
  }
}
export async function writeCache(value: PersistedState): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(value));
}
