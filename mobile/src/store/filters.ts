import { create } from 'zustand';
import type { ProductFilters, SortOption } from '@/lib/api';

type FiltersState = Required<Omit<ProductFilters, 'search' | 'category'>> & {
  setFilters: (f: Partial<FiltersState>) => void;
  reset: () => void;
};

const initial = {
  brands: [] as string[],
  minPrice: null as number | null,
  maxPrice: null as number | null,
  inStock: false,
  onSale: false,
  sort: 'featured' as SortOption,
};

export const useFiltersStore = create<FiltersState>((set) => ({
  ...initial,
  setFilters: (f) => set(f),
  reset: () => set(initial),
}));

export const activeFiltersCount = (s: typeof initial) =>
  (s.brands.length ? 1 : 0) +
  (s.minPrice != null || s.maxPrice != null ? 1 : 0) +
  (s.inStock ? 1 : 0) +
  (s.onSale ? 1 : 0);
