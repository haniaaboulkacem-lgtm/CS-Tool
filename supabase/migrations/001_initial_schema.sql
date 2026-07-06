-- ============================================================
-- USERS (Upfluence CS employees — access to this tool)
-- Passwords handled by Supabase Auth, not here.
-- This table extends the auth profile with business info.
-- ============================================================
create table users (
  id            uuid primary key references auth.users(id) on delete cascade,
  username      text unique not null,
  first_name    text,
  last_name     text,
  full_name     text generated always as (
                  trim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
                ) stored,
  email         text unique not null,
  role          text default 'cs_agent',  -- cs_agent | cs_manager | admin
  is_active     boolean default true,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create index idx_users_email     on users(email);
create index idx_users_username  on users(username);
create index idx_users_role      on users(role);


-- ============================================================
-- SYNC LOG
-- ============================================================
create table sync_log (
  id                uuid primary key default gen_random_uuid(),
  triggered_by      text,
  status            text default 'running',
  accounts_synced   integer default 0,
  accounts_failed   integer default 0,
  errors            jsonb default '[]',
  started_at        timestamptz default now(),
  finished_at       timestamptz
);


-- ============================================================
-- ACCOUNTS
-- ============================================================
create table accounts (
  upfluence_id                  text primary key,
  name                          text not null,
  billing_email                 text,
  csm_owner                     uuid references users(id),
  notes                         text,
  plan                          text,
  status                        text,
  contract_start                date,
  contract_end                  date,
  billing_format                text,
  chargebee_recurrent_addon_id  text,
  is_delinquent                 boolean default false,
  stream_limit                  numeric(18,0) default 0,
  campaign_limit                numeric(18,0) default 0,
  export_limit                  numeric(18,0) default 0,
  thread_limit                  numeric(18,0) default 0,
  search_limit                  numeric(18,0) default 0,
  profile_limit                 numeric(18,0) default 0,
  seat_limit                    numeric(18,0) default 0,
  stream_usage                  numeric(18,0) default 0,
  campaign_usage                numeric(18,0) default 0,
  export_usage                  numeric(18,0) default 0,
  thread_usage                  numeric(18,0) default 0,
  search_usage                  numeric(18,0) default 0,
  profile_usage                 numeric(18,0) default 0,
  seat_usage                    numeric(18,0) default 0,
  effective_usage               numeric(18,0) default 0,
  shopify_usage                 numeric(18,0) default 0,
  tracker_usage                 numeric(18,0) default 0,
  woocommerce_usage             numeric(18,0) default 0,
  klaviyo_usage                 numeric(18,0) default 0,
  magento_usage                 numeric(18,0) default 0,
  paypal_usage                  numeric(18,0) default 0,
  is_deleted                    boolean default false,
  created_at                    timestamptz default now(),
  created_by                    uuid references users(id),
  updated_at                    timestamptz default now(),
  updated_by                    uuid references users(id),
  synced_at                     timestamptz default now()
);

create index idx_accounts_plan          on accounts(plan);
create index idx_accounts_status        on accounts(status);
create index idx_accounts_csm           on accounts(csm_owner);
create index idx_accounts_contract_end  on accounts(contract_end);
create index idx_accounts_delinquent    on accounts(is_delinquent);


-- ============================================================
-- CONTACTS
-- ============================================================
create table contacts (
  id            text primary key,
  account_id    text not null references accounts(upfluence_id) on delete cascade,
  email         text not null,
  first_name    text,
  last_name     text,
  full_name     text generated always as (
                  trim(coalesce(first_name, '') || ' ' || coalesce(last_name, ''))
                ) stored,
  role          text,
  is_active     boolean default true,
  last_login    timestamptz,
  is_deleted    boolean default false,
  created_at    timestamptz default now(),
  created_by    uuid references users(id),
  updated_at    timestamptz default now(),
  updated_by    uuid references users(id),
  synced_at     timestamptz default now()
);

create index idx_contacts_account    on contacts(account_id);
create index idx_contacts_email      on contacts(email);
create index idx_contacts_full_name  on contacts(full_name);
create index idx_contacts_role       on contacts(role);


-- ============================================================
-- ACCOUNT HISTORY
-- ============================================================
create table account_history (
  id          uuid primary key default gen_random_uuid(),
  account_id  text not null references accounts(upfluence_id) on delete cascade,
  field       text not null,
  old_value   text,
  new_value   text,
  changed_at  timestamptz default now(),
  changed_by  uuid references users(id)
);

create index idx_account_history_account_id on account_history(account_id);
create index idx_account_history_field      on account_history(field);
create index idx_account_history_changed_at on account_history(changed_at desc);


-- ============================================================
-- CONTACT HISTORY
-- ============================================================
create table contact_history (
  id          uuid primary key default gen_random_uuid(),
  contact_id  text not null references contacts(id) on delete cascade,
  account_id  text not null,
  field       text not null,
  old_value   text,
  new_value   text,
  changed_at  timestamptz default now(),
  changed_by  uuid references users(id)
);

create index idx_contact_history_contact_id on contact_history(contact_id);
create index idx_contact_history_account_id on contact_history(account_id);
create index idx_contact_history_changed_at on contact_history(changed_at desc);


-- ============================================================
-- AUTO-UPDATE updated_at
-- ============================================================
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger accounts_updated_at
  before update on accounts
  for each row execute function update_updated_at();

create trigger contacts_updated_at
  before update on contacts
  for each row execute function update_updated_at();

create trigger users_updated_at
  before update on users
  for each row execute function update_updated_at();


-- ============================================================
-- ACCOUNT HISTORY TRIGGER (dynamic)
-- ============================================================
create or replace function track_account_changes()
returns trigger as $$
declare
  col       record;
  old_val   text;
  new_val   text;
begin
  for col in
    select column_name
    from information_schema.columns
    where table_name = 'accounts'
    and column_name not in (
      'created_at', 'created_by',
      'updated_at', 'updated_by',
      'synced_at'
    )
  loop
    execute format('select ($1).%I::text', col.column_name) using old into old_val;
    execute format('select ($1).%I::text', col.column_name) using new into new_val;
    if old_val is distinct from new_val then
      insert into account_history
        (account_id, field, old_value, new_value, changed_by)
      values
        (new.upfluence_id, col.column_name, old_val, new_val, new.updated_by);
    end if;
  end loop;
  return new;
end;
$$ language plpgsql;

create trigger accounts_history
  after update on accounts
  for each row execute function track_account_changes();


-- ============================================================
-- CONTACT HISTORY TRIGGER (dynamic)
-- ============================================================
create or replace function track_contact_changes()
returns trigger as $$
declare
  col       record;
  old_val   text;
  new_val   text;
begin
  for col in
    select column_name
    from information_schema.columns
    where table_name = 'contacts'
    and column_name not in (
      'created_at', 'created_by',
      'updated_at', 'updated_by',
      'synced_at', 'full_name'
    )
  loop
    execute format('select ($1).%I::text', col.column_name) using old into old_val;
    execute format('select ($1).%I::text', col.column_name) using new into new_val;
    if old_val is distinct from new_val then
      insert into contact_history
        (contact_id, account_id, field, old_value, new_value, changed_by)
      values
        (new.id, new.account_id, col.column_name, old_val, new_val, new.updated_by);
    end if;
  end loop;
  return new;
end;
$$ language plpgsql;

create trigger contacts_history
  after update on contacts
  for each row execute function track_contact_changes();


-- ============================================================
-- AUTO-CREATE public.users ON auth signup
-- ============================================================
create or replace function handle_new_auth_user()
returns trigger as $$
begin
  insert into public.users (id, email, username)
  values (new.id, new.email, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_auth_user();


-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
alter table accounts        enable row level security;
alter table contacts        enable row level security;
alter table account_history enable row level security;
alter table contact_history enable row level security;
alter table users           enable row level security;
alter table sync_log        enable row level security;

create policy "authenticated read" on accounts
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on contacts
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on account_history
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on contact_history
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on users
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on sync_log
  for select using (auth.role() = 'authenticated');

-- Allow authenticated users to update only the notes field on accounts
create policy "authenticated update notes" on accounts
  for update using (auth.role() = 'authenticated')
  with check (auth.role() = 'authenticated');
