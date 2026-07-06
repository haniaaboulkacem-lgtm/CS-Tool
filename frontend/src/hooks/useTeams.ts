import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Team, Contact } from "@/types";

export interface TeamsPage {
  data: Team[];
  count: number;
}

export function useTeams(page: number, pageSize: number, search: string = "") {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery<TeamsPage>({
    queryKey: ["teams", { page, pageSize, search }],
    queryFn: async () => {
      let query = supabase
        .from("teams")
        .select("*, accounts(name)", { count: "exact" })
        .order("name", { ascending: true })
        .range(from, to);

      if (search) {
        query = query.ilike("name", `%${search}%`);
      }

      const { data, count, error } = await query;
      if (error) throw error;
      return { data: (data ?? []) as (Team & { accounts?: { name: string } | null })[], count: count ?? 0 };
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useTeamDetail(id: string) {
  return useQuery<Team & { accounts?: { name: string; upfluence_id: string } | null }>({
    queryKey: ["team", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teams")
        .select("*, accounts(name, upfluence_id)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!id,
  });
}

export function useTeamMembers(teamId: string) {
  return useQuery<Contact[]>({
    queryKey: ["team-members", teamId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_teams")
        .select("contacts(*)")
        .eq("team_id", teamId);
      if (error) throw error;
      return (data ?? []).map((row: any) => row.contacts as Contact);
    },
    enabled: !!teamId,
    staleTime: 30_000,
  });
}

export function useContactTeams(contactId: string) {
  return useQuery<Team[]>({
    queryKey: ["contact-teams", contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contact_teams")
        .select("teams(*)")
        .eq("contact_id", contactId);
      if (error) throw error;
      return (data ?? []).map((row: any) => row.teams as Team);
    },
    enabled: !!contactId,
    staleTime: 30_000,
  });
}

export function useAccountTeams(accountId: string) {
  return useQuery<Team[]>({
    queryKey: ["account-teams", accountId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("teams")
        .select("*")
        .eq("account_id", accountId)
        .eq("archived", false)
        .order("name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Team[];
    },
    enabled: !!accountId,
    staleTime: 30_000,
  });
}
