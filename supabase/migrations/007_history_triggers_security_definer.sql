-- Triggers must bypass RLS when writing to history tables.
-- SECURITY DEFINER makes them run as the function owner (superuser), not the caller.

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
$$ language plpgsql security definer;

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
$$ language plpgsql security definer;
