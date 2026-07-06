import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { ReportDefinition, ReportFilter } from "@/lib/reportFields";
import { OBJECT_PK } from "@/lib/reportFields";

export type { ReportDefinition };

export function useSavedReports() {
  return useQuery<ReportDefinition[]>({
    queryKey: ["saved-reports"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("reports")
        .select("*")
        .order("updated_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as ReportDefinition[];
    },
  });
}

export function useSaveReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (report: ReportDefinition) => {
      if (report.id) {
        const { error } = await supabase
          .from("reports")
          .update({ name: report.name, object_type: report.object_type, columns: report.columns, filters: report.filters })
          .eq("id", report.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from("reports")
          .insert({ name: report.name, object_type: report.object_type, columns: report.columns, filters: report.filters });
        if (error) throw error;
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-reports"] }),
  });
}

export function useDeleteReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("reports").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["saved-reports"] }),
  });
}

async function executeReport(report: ReportDefinition): Promise<Record<string, unknown>[]> {
  const pk = OBJECT_PK[report.object_type];
  const selectCols = Array.from(new Set([...report.columns, pk]));

  let query = (supabase.from(report.object_type) as any).select(selectCols.join(", "));

  // Always exclude soft-deleted rows when column exists
  if (report.object_type === "accounts" || report.object_type === "contacts") {
    query = query.eq("is_deleted", false);
  }

  for (const f of report.filters) {
    switch (f.operator) {
      case "eq":           query = query.eq(f.field, f.value);                break;
      case "neq":          query = query.neq(f.field, f.value);               break;
      case "gt":           query = query.gt(f.field, f.value);                break;
      case "gte":          query = query.gte(f.field, f.value);               break;
      case "lt":           query = query.lt(f.field, f.value);                break;
      case "lte":          query = query.lte(f.field, f.value);               break;
      case "ilike":        query = query.ilike(f.field, `%${f.value}%`);      break;
      case "is_null":      query = query.is(f.field, null);                   break;
      case "is_not_null":  query = query.not(f.field, "is", null);            break;
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Record<string, unknown>[];
}

export function useRunReport(report: ReportDefinition | null) {
  return useQuery<Record<string, unknown>[]>({
    queryKey: ["run-report", report],
    queryFn: () => executeReport(report!),
    enabled: !!report,
    staleTime: 0,
  });
}
