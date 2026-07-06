export interface Account {
  upfluence_id: string;
  name: string;
  billing_email: string | null;
  csm_owner: string | null;
  notes: string | null;
  plan: string | null;
  status: string | null;
  contract_start: string | null;
  contract_end: string | null;
  billing_format: string | null;
  chargebee_recurrent_addon_id: string | null;
  chargebee_subscription_string_id: string | null;
  chargebee_sandbox: boolean;
  chargebee_addon_id: string | null;
  chargebee_currency: string | null;
  chargebee_amount_due_cents: number;
  chargebee_next_billing_date: string | null;
  chargebee_subscription_date: string | null;
  is_delinquent: boolean;
  features: string[];
  scopes: string[];
  platform: string | null;
  token_mode: boolean;
  deactivation_reason: string | null;
  salesforce_id: string | null;
  mrr: number;
  csm_name: string | null;
  ob_specialist: string | null;
  tier: string | null;
  stream_limit: number;
  campaign_limit: number;
  export_limit: number;
  thread_limit: number;
  search_limit: number;
  profile_limit: number;
  seat_limit: number;
  stream_usage: number;
  campaign_usage: number;
  export_usage: number;
  thread_usage: number;
  search_usage: number;
  profile_usage: number;
  seat_usage: number;
  effective_usage: number;
  shopify_usage: number;
  tracker_usage: number;
  woocommerce_usage: number;
  klaviyo_usage: number;
  magento_usage: number;
  paypal_usage: number;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  synced_at: string;
  users?: { full_name: string | null; id: string } | null;
}

export interface Contact {
  id: string;
  account_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string;
  role: string | null;
  role_id: number | null;
  account_type: string | null;
  is_active: boolean;
  avatar_url: string | null;
  platform: string | null;
  sso_issuer: string | null;
  omniscient: boolean;
  expires_at: string | null;
  email_validated_at: string | null;
  deactivated_at: string | null;
  last_login: string | null;
  is_deleted: boolean;
  created_at: string;
  updated_at: string;
  synced_at: string;
  accounts?: { name: string; upfluence_id: string } | null;
}

export interface AccountHistory {
  id: string;
  account_id: string;
  field: string;
  old_value: string | null;
  new_value: string | null;
  changed_at: string;
  changed_by: string | null;
  users?: { full_name: string | null } | null;
}

export interface SyncLog {
  id: string;
  triggered_by: string | null;
  status: string;
  accounts_synced: number;
  accounts_failed: number;
  errors: string[];
  started_at: string;
  finished_at: string | null;
}

export interface User {
  id: string;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: number;
  account_id: string;
  name: string;
  scopes: string[];
  archived: boolean;
  omniscient: boolean;
  account_type: string | null;
  currency: string | null;
  user_count: number;
  synced_at: string;
}

export type SyncStatus = "idle" | "running" | "error" | "success";
