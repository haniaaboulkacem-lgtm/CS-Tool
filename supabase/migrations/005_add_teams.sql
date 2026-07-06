create table teams (
  id           integer primary key,
  account_id   text not null references accounts(upfluence_id) on delete cascade,
  name         text not null,
  scopes       text[] default '{}',
  archived     boolean default false,
  omniscient   boolean default false,
  account_type text,
  currency     text,
  user_count   integer default 0,
  synced_at    timestamptz default now()
);

create index idx_teams_account on teams(account_id);
create index idx_teams_archived on teams(archived);

create table contact_teams (
  contact_id  text not null references contacts(id) on delete cascade,
  team_id     integer not null references teams(id) on delete cascade,
  primary key (contact_id, team_id)
);

create index idx_contact_teams_contact on contact_teams(contact_id);
create index idx_contact_teams_team    on contact_teams(team_id);

alter table teams         enable row level security;
alter table contact_teams enable row level security;

create policy "authenticated read" on teams
  for select using (auth.role() = 'authenticated');
create policy "authenticated read" on contact_teams
  for select using (auth.role() = 'authenticated');
