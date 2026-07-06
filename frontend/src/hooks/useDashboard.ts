import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Account } from "@/types";

interface DashboardStats {
  total_accounts: number;
  active_accounts: number;
  total_mrr: number;
  delinquent_count: number;
  total_contacts: number;
  expiring_soon: number;
}

interface ChartRow { name: string; value: number }

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: ["dashboard-stats"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("dashboard_stats");
      if (error) throw error;
      return data as DashboardStats;
    },
    staleTime: 60_000,
  });
}

export function useAccountsByPlan() {
  return useQuery<ChartRow[]>({
    queryKey: ["accounts-by-plan"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("accounts_by_plan");
      if (error) throw error;
      return (data as any[]).map((r) => ({ name: r.plan, value: Number(r.count) }));
    },
    staleTime: 60_000,
  });
}

export function useAccountsByStatus() {
  return useQuery<ChartRow[]>({
    queryKey: ["accounts-by-status"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("accounts_by_status");
      if (error) throw error;
      return (data as any[]).map((r) => ({ name: r.status, value: Number(r.count) }));
    },
    staleTime: 60_000,
  });
}

export function useAccountsByTier() {
  return useQuery<ChartRow[]>({
    queryKey: ["accounts-by-tier"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("accounts_by_tier");
      if (error) throw error;
      return (data as any[]).map((r) => ({ name: r.tier, value: Number(r.count) }));
    },
    staleTime: 60_000,
  });
}

export function useMrrByPlan() {
  return useQuery<{ name: string; mrr: number; accounts: number }[]>({
    queryKey: ["mrr-by-plan"],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("mrr_by_plan");
      if (error) throw error;
      return (data as any[]).map((r) => ({
        name: r.plan,
        mrr: Number(r.total_mrr),
        accounts: Number(r.account_count),
      }));
    },
    staleTime: 60_000,
  });
}

export function useUpcomingRenewals() {
  return useQuery<Account[]>({
    queryKey: ["upcoming-renewals"],
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      const in60 = new Date(Date.now() + 60 * 86400 * 1000).toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("accounts")
        .select("upfluence_id, name, plan, status, mrr, csm_name, contract_end")
        .gte("contract_end", today)
        .lte("contract_end", in60)
        .eq("is_deleted", false)
        .order("contract_end", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Account[];
    },
    staleTime: 60_000,
  });
}
