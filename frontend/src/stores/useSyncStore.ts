import { create } from "zustand";
import type { SyncStatus } from "@/types";

interface SyncStore {
  status: SyncStatus;
  lastSyncedAt: string | null;
  accountsSynced: number;
  errors: string[];
  setStatus: (status: SyncStatus) => void;
  setSyncResult: (result: { lastSyncedAt: string; accountsSynced: number; errors: string[] }) => void;
}

export const useSyncStore = create<SyncStore>()((set) => ({
  status: "idle",
  lastSyncedAt: null,
  accountsSynced: 0,
  errors: [],
  setStatus: (status) => set({ status }),
  setSyncResult: ({ lastSyncedAt, accountsSynced, errors }) =>
    set({ lastSyncedAt, accountsSynced, errors }),
}));
