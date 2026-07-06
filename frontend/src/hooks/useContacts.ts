import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { Contact } from "@/types";

export interface ContactsPage {
  data: Contact[];
  count: number;
}

export function useContacts(page: number, pageSize: number, search: string = "") {
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  return useQuery<ContactsPage>({
    queryKey: ["contacts", { page, pageSize, search }],
    queryFn: async () => {
      let query = supabase
        .from("contacts")
        .select("*, accounts(name, upfluence_id)", { count: "exact" })
        .eq("is_deleted", false)
        .order("full_name", { ascending: true })
        .range(from, to);

      if (search) {
        query = query.or(`email.ilike.%${search}%,full_name.ilike.%${search}%`);
      }

      const { data, count, error } = await query;
      if (error) throw error;
      return { data: (data ?? []) as Contact[], count: count ?? 0 };
    },
    staleTime: 30_000,
    placeholderData: (prev) => prev,
  });
}

export function useContactDetail(id: string) {
  return useQuery<Contact>({
    queryKey: ["contact", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contacts")
        .select("*, accounts(name, upfluence_id)")
        .eq("id", id)
        .single();
      if (error) throw error;
      return data as Contact;
    },
    enabled: !!id,
  });
}

export function useAccountContacts(accountId: string) {
  return useQuery<Contact[]>({
    queryKey: ["account-contacts", accountId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("contacts")
        .select("*")
        .eq("account_id", accountId)
        .eq("is_deleted", false)
        .order("full_name", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Contact[];
    },
    enabled: !!accountId,
    staleTime: 30_000,
  });
}
