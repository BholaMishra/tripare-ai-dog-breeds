export type Range = { min: number; max: number };
export type BreedImage = {
  id: string;
  url: string;
  thumb: string;
  medium: string;
  large: string;
  attribution: {
    author: string;
    license: string;
    license_url: string;
    source: string;
    source_url: string;
  };
};
export type BreedTraits = {
  energy: number;
  trainability: number;
  barking: number;
  grooming: number;
  shedding: number;
  drooling: number;
  good_with_children: number;
  good_with_dogs: number;
  good_with_strangers: number;
  apartment_friendly: number;
  exercise_minutes: number;
  temperament: string[];
};
export type BreedAttributes = {
  name: string;
  description: string;
  hypoallergenic: boolean;
  life: Range;
  male_weight: Range;
  female_weight: Range;
  male_height: Range;
  female_height: Range;
  origin: { country: string; region: string; era: string };
  coat: { type: string; length: string; colors: string[] };
  traits?: BreedTraits;
  other_names: string[];
  recognized_by: string[];
  sources: { url: string; title: string }[];
  images: BreedImage[];
};
export type Breed = {
  id: string;
  type: 'breed';
  attributes: BreedAttributes;
  relationships: { group: { data: { id: string; type: 'group' } | null } };
};
export type BreedGroup = {
  id: string;
  type: 'group';
  attributes: { name: string };
  relationships?: { breeds?: { data: { id: string; type: 'breed' }[] } };
};
export type ApiCollection<T> = {
  data: T[];
  meta?: {
    pagination?: {
      current: number;
      next: number | null;
      last: number;
      records: number;
    };
  };
  links?: { next?: string | null };
};
export type ApiSingle<T> = { data: T };
export type SyncStatus = 'idle' | 'syncing' | 'success' | 'offline' | 'error';
export type SizeBand = 'small' | 'medium' | 'large' | 'giant';
export type BreedFilters = {
  groups: string[];
  sizes: SizeBand[];
  coats: string[];
  hypoallergenic: 'all' | 'yes' | 'no';
  traitKey: keyof BreedTraits | 'none';
  traitMin: number;
};
