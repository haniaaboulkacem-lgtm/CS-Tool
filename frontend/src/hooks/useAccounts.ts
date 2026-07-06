import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Account } from "@/types";
import { useFilterStore } from "@/stores/useFilterStore";

export interface AccountsPage {
  data: Account[];
  count: number;
}

export interface SortState {
  by: string;
  dir: "asc" | "desc";
}

export function useAccounts(page: number, pageSize: number, sort: SortState) {
  const { search, plan, status, csmOwner, isDelinquent } = useFilterStore();

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery<AccountsPage>({
    queryKey: ["accounts", { search, plan, status, csmOwner, isDelinquent, page, pageSize, sort }],
    queryFn: async () => {
      let query = supabase
        .from("accounts")
        .select("*", { count: "exact" })
        .eq("is_deleted", false)
        .order(sort.by, { ascending: sort.dir === "asc" })
        .range(from, to);

      if (search) {
        query = query.or(
          `name.ilike.%${search}%,upfluence_id.ilike.%${search}%,billing_email.ilike.%${search}%`
        );
      }
      if (plan) query = query.eq("plan", plan);
      if (status) query = query.eq("status", status);
      if (csmOwner) query = query.eq("csm_owner", csmOwner);
      if (isDelinquent) query = query.eq("is_delinquent", true);

      const { data, count, error } = await query;
      if (error) throw error;
      return { data: (data ?? []) as Account[], count: count ?? 0 };
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useAccountStats() {
  return useQuery({
    queryKey: ["account-stats"],
    queryFn: async () => {
      const [totalRes, activeRes, inactiveRes, delinquentRes] = await Promise.all([
        supabase.from("accounts").select("*", { count: "exact", head: true }).eq("is_deleted", false),
        supabase.from("accounts").select("*", { count: "exact", head: true }).eq("is_deleted", false).eq("status", "active"),
        supabase.from("accounts").select("*", { count: "exact", head: true }).eq("is_deleted", false).eq("status", "inactive"),
        supabase.from("accounts").select("*", { count: "exact", head: true }).eq("is_deleted", false).eq("is_delinquent", true),
      ]);
      return {
        total:      totalRes.count ?? 0,
        active:     activeRes.count ?? 0,
        inactive:   inactiveRes.count ?? 0,
        delinquent: delinquentRes.count ?? 0,
      };
    },
    staleTime: 60_000,
  });
}

export function useAccountFilterOptions() {
  return useQuery({
    queryKey: ["account-filter-options"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("accounts")
        .select("plan, status")
        .eq("is_deleted", false);
      if (error) throw error;
      const plans = [...new Set(data.map((a) => a.plan).filter(Boolean))].sort() as string[];
      const statuses = [...new Set(data.map((a) => a.status).filter(Boolean))].sort() as string[];
      return { plans, statuses };
    },
    staleTime: 300_000,
  });
}
