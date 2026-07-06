alter table accounts
  add column if not exists salesforce_id   text,
  add column if not exists mrr             integer default 0,
  add column if not exists csm_name        text,
  add column if not exists ob_specialist   text,
  add column if not exists tier            text;
