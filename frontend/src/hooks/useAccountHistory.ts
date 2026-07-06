import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { AccountHistory } from "@/types";

export function useAccountHistory(accountId: string) {
  return useQuery({
    queryKey: ["account-history", accountId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("account_history")
        .select("*, users(full_name)")
        .eq("account_id", accountId)
        .order("changed_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return data as AccountHistory[];
    },
    enabled: !!accountId,
    staleTime: 30_000,
  });
}
