-- ============================================================
-- Add fields from Upfluence API not captured in initial schema
-- ============================================================

-- From Company
alter table accounts
  add column if not exists features              text[]      default '{}',
  add column if not exists scopes                text[]      default '{}',
  add column if not exists platform              text,
  add column if not exists token_mode            boolean     default false,
  add column if not exists deactivation_reason   text;

-- From ChargebeeSubscription
alter table accounts
  add column if not exists chargebee_subscription_string_id  text,
  add column if not exists chargebee_sandbox                  boolean     default false,
  add column if not exists chargebee_addon_id                 text,
  add column if not exists chargebee_currency                 text,
  add column if not exists chargebee_amount_due_cents         integer     default 0,
  add column if not exists chargebee_next_billing_date        timestamptz,
  add column if not exists chargebee_subscription_date        timestamptz;
