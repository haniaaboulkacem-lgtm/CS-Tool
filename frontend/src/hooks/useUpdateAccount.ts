import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export function useUpdateAccount(upfluenceId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({ field, value }: { field: string; value: string | number | boolean | null }) => {
      const { error } = await supabase
        .from("accounts")
        .update({ [field]: value })
        .eq("upfluence_id", upfluenceId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["account", upfluenceId] });
      qc.invalidateQueries({ queryKey: ["account-history", upfluenceId] });
    },
  });
}

export function useUpdateAccountBatch(upfluenceId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (fields: Record<string, string | number | null>) => {
      const { error } = await supabase
        .from("accounts")
        .update(fields)
        .eq("upfluence_id", upfluenceId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["account", upfluenceId] });
      qc.invalidateQueries({ queryKey: ["account-history", upfluenceId] });
    },
  });
}

export function useDeleteAccount(upfluenceId: string) {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase
        .from("accounts")
        .delete()
        .eq("upfluence_id", upfluenceId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["accounts"] });
    },
  });
}
