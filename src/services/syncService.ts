import NetInfo from '@react-native-community/netinfo';
import { fetchAllBreeds, fetchGroups } from './api';
import { useBreedStore } from '../store/breedStore';
export async function syncBreeds(_options: {
  reason: 'startup' | 'manual' | 'reconnect';
}): Promise<void> {
  const store = useBreedStore.getState();
  const network = await NetInfo.fetch();
  if (!network.isConnected || network.isInternetReachable === false) {
    store.setFailure('You are offline. Showing saved breeds.', true);
    return;
  }
  store.setSyncing();
  try {
    const [breeds, groups] = await Promise.all([
      fetchAllBreeds((page, total) =>
        useBreedStore.getState().setProgress(Math.round((page / total) * 95)),
      ),
      fetchGroups(),
    ]);
    await useBreedStore.getState().setData(breeds, groups);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Unable to sync data';
    useBreedStore
      .getState()
      .setFailure(`Sync failed. Cached data is still available. ${message}`);
    throw error;
  }
}
