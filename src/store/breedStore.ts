import { create } from 'zustand';
import type { Breed, BreedGroup, SyncStatus } from '../types/dog';
import { readCache, writeCache } from '../services/storage';
type State = {
  breeds: Record<string, Breed>;
  groups: Record<string, BreedGroup>;
  syncedAt: number | null;
  status: SyncStatus;
  syncError: string | null;
  progress: number;
  hydrated: boolean;
  hydrate: () => Promise<void>;
  setSyncing: () => void;
  setProgress: (n: number) => void;
  setData: (breeds: Breed[], groups: BreedGroup[]) => Promise<void>;
  setFailure: (message: string, offline?: boolean) => void;
};
export const useBreedStore = create<State>((set, get) => ({
  breeds: {},
  groups: {},
  syncedAt: null,
  status: 'idle',
  syncError: null,
  progress: 0,
  hydrated: false,
  hydrate: async () => {
    const saved = await readCache();
    if (saved)
      set({
        breeds: saved.breeds,
        groups: saved.groups,
        syncedAt: saved.syncedAt,
      });
    set({ hydrated: true });
  },
  setSyncing: () => set({ status: 'syncing', syncError: null, progress: 0 }),
  setProgress: progress => set({ progress }),
  setData: async (breeds, groups) => {
    const breedMap = Object.fromEntries(breeds.map(b => [b.id, b]));
    const groupMap = Object.fromEntries(groups.map(g => [g.id, g]));
    const syncedAt = Date.now();
    const next = { breeds: breedMap, groups: groupMap, syncedAt };
    await writeCache(next);
    set({ ...next, status: 'success', syncError: null, progress: 100 });
  },
  setFailure: (message, offline = false) =>
    set({ status: offline ? 'offline' : 'error', syncError: message }),
}));
export const selectBreeds = (s: State) => Object.values(s.breeds);
