-- Install after main-site-baseline.sql. One row is both the quota charge and
-- the cache entry; it contains no question, raw cast, location or prompt.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';

create table if not exists public.destiny_liuyao_readings (
  member_id uuid not null references public.destiny_members(id) on delete cascade,
  cache_key text not null check (cache_key ~ '^[0-9a-f]{64}$'),
  quota_day date not null,
  lease uuid,
  ciphertext text check (octet_length(ciphertext) between 40 and 131072),
  expires_at timestamptz not null,
  primary key (member_id, cache_key),
  check ((lease is null) <> (ciphertext is null))
);
create index if not exists destiny_liuyao_day on public.destiny_liuyao_readings(member_id,quota_day);
create index if not exists destiny_liuyao_expiry on public.destiny_liuyao_readings(expires_at);
alter table public.destiny_liuyao_readings enable row level security;
revoke all on public.destiny_liuyao_readings from public, anon, authenticated, service_role;

-- Only the authenticated server supplies member ID and limit. Never keep a
-- transaction open for the network call. A dead worker costs at most 5 min.
create or replace function public.destiny_liuyao_quota(
  p_member uuid, p_action text, p_limit integer,
  p_key text, p_token uuid, p_ciphertext text
) returns jsonb language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  stamp timestamptz;
  today date;
  remaining integer;
  answer text;
  ticket uuid;
begin
  if p_limit is null or p_limit < 0 or p_action is null or p_action not in ('quota','reserve','finish')
    or (p_action <> 'quota' and (p_key is null or p_key !~ '^[0-9a-f]{64}$'))
    or (p_action = 'finish' and p_token is null) then
    raise exception 'Invalid reading request';
  end if;

  -- Serialize all decisions for this account, including distinct keys competing
  -- for one remaining slot. Sample the clock after any lock wait.
  perform 1 from public.destiny_members where id = p_member for update;
  if not found then raise exception 'Unknown member'; end if;
  stamp := clock_timestamp();
  today := (stamp at time zone 'Asia/Shanghai')::date;

  if p_action = 'finish' then
    -- Only the current lease may commit or refund. A late failure must not
    -- remove a new worker's lease or a successful answer.
    if p_ciphertext is null then
      delete from public.destiny_liuyao_readings
       where member_id = p_member and cache_key = p_key and lease = p_token;
    else
      update public.destiny_liuyao_readings
         set ciphertext = p_ciphertext, lease = null, expires_at = stamp + interval '168 hours'
       where member_id = p_member and cache_key = p_key and lease = p_token and expires_at > stamp;
    end if;
    if not found then raise exception 'Reading lease lost'; end if;
  end if;

  select greatest(0, p_limit - count(*)::integer) into remaining
    from public.destiny_liuyao_readings
   where member_id = p_member and quota_day = today and expires_at > stamp;
  if p_action <> 'reserve' then
    return jsonb_build_object('status','ok','remaining',remaining);
  end if;

  -- Cross-midnight repeats are free, including when today's quota is exhausted.
  select ciphertext into answer from public.destiny_liuyao_readings
   where member_id = p_member and cache_key = p_key and expires_at > stamp;
  if found then
    return jsonb_build_object('status',case when answer is null then 'busy' else 'cached' end,
                              'remaining',remaining,'ciphertext',answer);
  end if;
  if remaining = 0 then
    return jsonb_build_object('status','limited','remaining',0);
  end if;

  -- Bound housekeeping on active sites even without pg_cron. Expired entries
  -- are never usable or billable, regardless of when physically deleted.
  delete from public.destiny_liuyao_readings where ctid in (
    select ctid from public.destiny_liuyao_readings where expires_at <= stamp
    order by expires_at limit 32 for update skip locked
  );

  ticket := gen_random_uuid();
  insert into public.destiny_liuyao_readings as item
    (member_id,cache_key,quota_day,lease,expires_at)
    values (p_member,p_key,today,ticket,stamp + interval '5 minutes')
    on conflict (member_id,cache_key) do update
      set quota_day = today, lease = ticket, ciphertext = null, expires_at = excluded.expires_at
      where item.expires_at <= stamp;
  if not found then raise exception 'Reading lease conflict'; end if;
  return jsonb_build_object('status','reserved','remaining',remaining - 1,'token',ticket);
end $$;

revoke all on function public.destiny_liuyao_quota(uuid,text,integer,text,uuid,text)
  from public, anon, authenticated;
grant execute on function public.destiny_liuyao_quota(uuid,text,integer,text,uuid,text)
  to service_role;
notify pgrst, 'reload schema';
commit;

-- Optional for installations with pg_cron: also purge on idle days.
-- select cron.schedule('dp-liuyao-cleanup-v1','17 * * * *',
--   $job$delete from public.destiny_liuyao_readings where expires_at <= now()$job$);
