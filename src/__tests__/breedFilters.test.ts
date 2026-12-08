import { filterBreeds, defaultFilters } from '../utils/breedFilters';
import type { Breed } from '../types/dog';
const make = (name: string): Breed => ({
  id: name,
  type: 'breed',
  attributes: {
    name,
    description: '',
    hypoallergenic: false,
    life: { min: 10, max: 12 },
    male_weight: { min: 2, max: 8 },
    female_weight: { min: 2, max: 7 },
    male_height: { min: 10, max: 20 },
    female_height: { min: 10, max: 18 },
    origin: { country: '', region: '', era: '' },
    coat: { type: 'single', length: 'short', colors: [] },
    other_names: ['Test alias'],
    recognized_by: [],
    sources: [],
    images: [],
  },
  relationships: { group: { data: null } },
});
describe('filterBreeds', () => {
  it('searches primary and alternate names', () => {
    expect(
      filterBreeds([make('Beagle')], 'alias', defaultFilters),
    ).toHaveLength(1);
  });
  it('returns all records for empty filters', () => {
    expect(filterBreeds([make('Beagle')], '', defaultFilters)).toHaveLength(1);
  });
});

export const sortOptions = ['A to Z', 'Z TO A'];
