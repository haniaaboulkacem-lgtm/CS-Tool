alter table contacts
  add column if not exists avatar_url           text,
  add column if not exists platform             text,
  add column if not exists role_id              integer,
  add column if not exists account_type         text,
  add column if not exists expires_at           timestamptz,
  add column if not exists email_validated_at   timestamptz,
  add column if not exists deactivated_at       timestamptz,
  add column if not exists omniscient           boolean default false,
  add column if not exists sso_issuer           text;
