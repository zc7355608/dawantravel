import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface FilterState {
  cityId: number | null;
  category: string | null;
  keyword: string;
  setCityId: (id: number | null) => void;
  setCategory: (c: string | null) => void;
  setKeyword: (k: string) => void;
  reset: () => void;
}

export const useFilterStore = create<FilterState>()(
  persist(
    (set) => ({
      cityId: null,
      category: null,
      keyword: '',
      setCityId: (cityId) => set({ cityId }),
      setCategory: (category) => set({ category }),
      setKeyword: (keyword) => set({ keyword }),
      reset: () => set({ cityId: null, category: null, keyword: '' }),
    }),
    { name: 'dawan-filter' },
  ),
);
