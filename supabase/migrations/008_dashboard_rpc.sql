create or replace function dashboard_stats()
returns json language sql security definer as $$
  select json_build_object(
    'total_accounts',  (select count(*)                from accounts where is_deleted = false),
    'active_accounts', (select count(*)                from accounts where status = 'active' and is_deleted = false),
    'total_mrr',       (select coalesce(sum(mrr), 0)   from accounts where status = 'active' and is_deleted = false),
    'delinquent_count',(select count(*)                from accounts where is_delinquent = true and is_deleted = false),
    'total_contacts',  (select count(*)                from contacts where is_deleted = false),
    'expiring_soon',   (select count(*)                from accounts where contract_end between current_date and current_date + interval '60 days' and is_deleted = false)
  )
$$;

create or replace function accounts_by_plan()
returns table(plan text, count bigint) language sql security definer as $$
  select coalesce(a.plan, 'Unknown'), count(*)
  from accounts a
  where a.is_deleted = false
  group by a.plan
  order by count(*) desc
  limit 12;
$$;

create or replace function accounts_by_status()
returns table(status text, count bigint) language sql security definer as $$
  select coalesce(a.status, 'Unknown'), count(*)
  from accounts a
  where a.is_deleted = false
  group by a.status
  order by count(*) desc;
$$;

create or replace function accounts_by_tier()
returns table(tier text, count bigint) language sql security definer as $$
  select coalesce(a.tier, 'Unknown'), count(*)
  from accounts a
  where a.is_deleted = false
  group by a.tier
  order by count(*) desc
  limit 10;
$$;

create or replace function mrr_by_plan()
returns table(plan text, total_mrr bigint, account_count bigint) language sql security definer as $$
  select coalesce(a.plan, 'Unknown'), coalesce(sum(a.mrr), 0)::bigint, count(*)
  from accounts a
  where a.is_deleted = false and a.mrr > 0
  group by a.plan
  order by sum(a.mrr) desc;
$$;
