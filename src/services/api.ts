import axios from 'axios';
import type { ApiCollection, ApiSingle, Breed, BreedGroup } from '../types/dog';

export const api = axios.create({
  baseURL: 'https://dogapi.dog/api/v2',
  timeout: 12000,
  headers: { Accept: 'application/vnd.api+json, application/json' },
});
const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
async function requestWithRetry<T>(
  run: () => Promise<T>,
  attempts = 3,
): Promise<T> {
  let last: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await run();
    } catch (error: unknown) {
      last = error;
      if (
        axios.isAxiosError(error) &&
        error.response &&
        error.response.status < 500 &&
        error.response.status !== 429
      )
        throw error;
      if (i < attempts - 1) await wait(400 * Math.pow(2, i));
    }
  }
  throw last instanceof Error ? last : new Error('Request failed');
}
export async function fetchBreedPage(
  page: number,
): Promise<ApiCollection<Breed>> {
  return requestWithRetry(
    async () =>
      (
        await api.get<ApiCollection<Breed>>('/breeds', {
          params: { 'page[number]': page, 'page[size]': 48 },
        })
      ).data,
  );
}
export async function fetchAllBreeds(
  onPage?: (page: number, total: number) => void,
): Promise<Breed[]> {
  const first = await fetchBreedPage(1);
  const pages = first.meta?.pagination?.last ?? 1;
  const results: Breed[] = [...first.data];
  onPage?.(1, pages);
  // Small bounded concurrency avoids a burst while all six pages are assembled.
  for (let start = 2; start <= pages; start += 2) {
    const batch = await Promise.all(
      Array.from({ length: Math.min(2, pages - start + 1) }, (_, i) =>
        fetchBreedPage(start + i),
      ),
    );
    batch.forEach((page, index) => {
      results.push(...page.data);
      onPage?.(start + index, pages);
    });
  }
  const byId = new Map<string, Breed>();
  results.forEach(b => byId.set(b.id, b));
  return [...byId.values()].sort((a, b) =>
    a.attributes.name.localeCompare(b.attributes.name),
  );
}
export async function fetchGroups(): Promise<BreedGroup[]> {
  return requestWithRetry(
    async () =>
      (
        await api.get<ApiCollection<BreedGroup>>('/groups', {
          params: { 'page[number]': 1, 'page[size]': 1000 },
        })
      ).data.data,
  );
}
export async function fetchBreed(id: string): Promise<Breed> {
  return requestWithRetry(
    async () =>
      (await api.get<ApiSingle<Breed>>(`/breeds/${encodeURIComponent(id)}`))
        .data.data,
  );
}
