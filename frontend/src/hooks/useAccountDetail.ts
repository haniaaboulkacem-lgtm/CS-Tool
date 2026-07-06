import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Account } from "@/types";

export function useAccountDetail(upfluenceId: string) {
  return useQuery({
    queryKey: ["account", upfluenceId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("accounts")
        .select("*, users!csm_owner(id, full_name)")
        .eq("upfluence_id", upfluenceId)
        .single();
      if (error) throw error;
      return data as Account;
    },
    enabled: !!upfluenceId,
  });
}

export function useUpdateNotes(upfluenceId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (notes: string) => {
      const { error } = await supabase
        .from("accounts")
        .update({ notes })
        .eq("upfluence_id", upfluenceId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["account", upfluenceId] });
    },
  });
}
