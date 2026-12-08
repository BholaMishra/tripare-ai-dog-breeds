import type { Breed, BreedFilters, SizeBand } from '../types/dog';
function sizeOf(b: Breed): SizeBand {
  const max = Math.max(
    b.attributes.male_weight?.max ?? 0,
    b.attributes.female_weight?.max ?? 0,
  );
  if (max <= 10) return 'small';
  if (max <= 25) return 'medium';
  if (max <= 45) return 'large';
  return 'giant';
}
export function filterBreeds(
  breeds: Breed[],
  query: string,
  filters: BreedFilters,
): Breed[] {
  const q = query.trim().toLocaleLowerCase();
  return breeds.filter(b => {
    const a = b.attributes;
    const group = b.relationships.group.data?.id ?? '';
    if (
      q &&
      ![a.name, ...(a.other_names ?? [])].some(n =>
        n.toLocaleLowerCase().includes(q),
      )
    )
      return false;
    if (filters.groups.length && !filters.groups.includes(group)) return false;
    if (filters.sizes.length && !filters.sizes.includes(sizeOf(b)))
      return false;
    if (filters.coats.length && !filters.coats.includes(a.coat?.length ?? ''))
      return false;
    if (filters.hypoallergenic === 'yes' && !a.hypoallergenic) return false;
    if (filters.hypoallergenic === 'no' && a.hypoallergenic) return false;
    if (
      filters.traitKey !== 'none' &&
      ((a.traits?.[filters.traitKey] as number | undefined) ?? 0) <
        filters.traitMin
    )
      return false;
    return true;
  });
}
export const defaultFilters: BreedFilters = {
  groups: [],
  sizes: [],
  coats: [],
  hypoallergenic: 'all',
  traitKey: 'none',
  traitMin: 3,
};
export function groupBreeds(
  breeds: Breed[],
  groups: { id: string; attributes: { name: string } }[],
) {
  const names = new Map(groups.map(g => [g.id, g.attributes.name]));
  const grouped = new Map<string, Breed[]>();
  breeds.forEach(b => {
    const id = b.relationships.group.data?.id ?? 'ungrouped';
    const list = grouped.get(id) ?? [];
    list.push(b);
    grouped.set(id, list);
  });
  return [...grouped.entries()].map(([id, items]) => ({
    id,
    title: names.get(id) ?? 'Other / Unclassified',
    data: items,
  }));
}

export type BreedSortOrder = 'A to Z' | 'Z to A';

export function sortBreeds(breeds: Breed[], order: BreedSortOrder): Breed[] {
  return [...breeds].sort((a, b) => {
    const result = a.attributes.name.localeCompare(
      b.attributes.name,
      undefined,
      { sensitivity: 'base' },
    );

    return order === 'A to Z' ? result : -result;
  });
}
