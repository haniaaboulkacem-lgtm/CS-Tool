create table reports (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  object_type text not null,
  columns     text[] not null default '{}',
  filters     jsonb not null default '[]',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create trigger reports_updated_at
  before update on reports
  for each row execute function update_updated_at();

alter table reports enable row level security;

create policy "authenticated read"   on reports for select using (auth.role() = 'authenticated');
create policy "authenticated insert" on reports for insert with check (auth.role() = 'authenticated');
create policy "authenticated update" on reports for update using (auth.role() = 'authenticated');
create policy "authenticated delete" on reports for delete using (auth.role() = 'authenticated');
