import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { SyncLog } from "@/types";

export function useSyncLog(limit = 20) {
  return useQuery({
    queryKey: ["sync-log", limit],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("sync_log")
        .select("*")
        .order("started_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return data as SyncLog[];
    },
    staleTime: 15_000,
    refetchInterval: 10_000,
  });
}
