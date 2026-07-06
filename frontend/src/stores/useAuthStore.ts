import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import type { User } from "@/types";

interface AuthStore {
  session: Session | null;
  user: User | null;
  setSession: (session: Session | null) => void;
  setUser: (user: User | null) => void;
}

export const useAuthStore = create<AuthStore>()((set) => ({
  session: null,
  user: null,
  setSession: (session) => set({ session }),
  setUser: (user) => set({ user }),
}));
