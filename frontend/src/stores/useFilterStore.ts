import { create } from "zustand";

interface FilterStore {
  search: string;
  plan: string;
  status: string;
  csmOwner: string;
  isDelinquent: boolean;
  setSearch: (v: string) => void;
  setPlan: (v: string) => void;
  setStatus: (v: string) => void;
  setCsmOwner: (v: string) => void;
  setIsDelinquent: (v: boolean) => void;
  reset: () => void;
  hasActiveFilters: () => boolean;
}

export const useFilterStore = create<FilterStore>()((set, get) => ({
  search: "",
  plan: "",
  status: "",
  csmOwner: "",
  isDelinquent: false,
  setSearch: (search) => set({ search }),
  setPlan: (plan) => set({ plan }),
  setStatus: (status) => set({ status }),
  setCsmOwner: (csmOwner) => set({ csmOwner }),
  setIsDelinquent: (isDelinquent) => set({ isDelinquent }),
  reset: () => set({ search: "", plan: "", status: "", csmOwner: "", isDelinquent: false }),
  hasActiveFilters: () => {
    const { search, plan, status, csmOwner, isDelinquent } = get();
    return !!(search || plan || status || csmOwner || isDelinquent);
  },
}));
