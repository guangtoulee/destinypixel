-- Run once after report-commerce.sql. All changes are additive.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
create table if not exists public.destiny_first_reports (
  member_id uuid primary key references public.destiny_members(id),
  report_id uuid not null unique references public.destiny_report_access(report_id),
  created_at timestamptz not null default now()
);

create or replace function public.destiny_redeem_first_report(p_member uuid, p_report uuid)
returns text language plpgsql security definer set search_path = pg_catalog, public as $$
declare previous uuid;
begin
  perform 1 from public.destiny_members where id=p_member for update;
  if not found then return 'invalid'; end if;
  perform 1 from public.destiny_report_access where report_id=p_report and member_id=p_member for update;
  if not found then return 'invalid'; end if;
  select report_id into previous from public.destiny_first_reports where member_id=p_member;
  if found then
    if previous=p_report then return 'unlocked'; end if;
    return 'used';
  end if;
  if exists(select from public.destiny_report_orders where report_id=p_report
            and mode='live' and status in ('created','pending','completed','reversed','refunded')) then
    return 'order';
  end if;
  insert into public.destiny_first_reports(member_id,report_id) values(p_member,p_report);
  return 'unlocked';
end $$;

-- One calendar for the team. Even a 10 minute intro reserves a half-hour window.
create table if not exists public.destiny_consultations (
  id uuid primary key default gen_random_uuid(),
  member_id uuid not null references public.destiny_members(id),
  kind text not null check(kind in ('intro','reading')),
  slots timestamptz[] not null check(cardinality(slots) between 1 and 3),
  zone text not null check(length(zone) between 1 and 80),
  locale text not null check(locale in ('zh','en')),
  status text not null default 'pending' check(status in ('pending','confirmed','declined','cancelled','completed','expired')),
  scheduled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (scheduled_at is null or scheduled_at=any(slots)),
  check ((status in ('confirmed','completed')) = (scheduled_at is not null))
);
create unique index if not exists destiny_appointments_open on public.destiny_consultations(member_id)
  where status in ('pending','confirmed');
create unique index if not exists destiny_appointments_seat on public.destiny_consultations(scheduled_at)
  where status in ('confirmed','completed');
create unique index if not exists destiny_appointments_intro on public.destiny_consultations(member_id)
  where kind='intro' and status in ('confirmed','completed');
create index if not exists destiny_appointments_recent on public.destiny_consultations(member_id,created_at desc);

create or replace function public.destiny_request_consultation(p_member uuid,p_kind text,p_slots timestamptz[],p_zone text,p_locale text)
returns text language plpgsql security definer set search_path = pg_catalog, public as $$
declare stamp timestamptz := clock_timestamp();
begin
  if p_kind is null or p_kind not in ('intro','reading') or p_locale is null or p_locale not in ('zh','en')
    or p_zone is null or length(p_zone) not between 1 and 80 or p_slots is null or cardinality(p_slots) not between 1 and 3
    or (select count(distinct s) from unnest(p_slots) s)<>cardinality(p_slots)
    or exists(select from unnest(p_slots) s where s<stamp+interval '2 hours' or s>stamp+interval '21 days'
      or mod(extract(epoch from s),1800)<>0) then return 'invalid'; end if;
  perform 1 from public.destiny_members where id=p_member for update;
  if not found then return 'invalid'; end if;
  update public.destiny_consultations set status='expired',updated_at=stamp
    where member_id=p_member and status='pending' and stamp>=all(slots);
  -- Ended reservations consume their intro even if the guest did not show up.
  update public.destiny_consultations set status='completed',updated_at=stamp
    where member_id=p_member and status='confirmed'
      and scheduled_at+(case when kind='intro' then interval '10 minutes' else interval '30 minutes' end)<=stamp;
  if exists(select from public.destiny_consultations where member_id=p_member and status in ('pending','confirmed'))
    then return 'active'; end if;
  if p_kind='intro' and exists(select from public.destiny_consultations where member_id=p_member and kind='intro' and status='completed')
    then return 'used'; end if;
  if exists(select from public.destiny_consultations where scheduled_at=any(p_slots) and status in ('confirmed','completed'))
    then return 'busy'; end if;
  insert into public.destiny_consultations(member_id,kind,slots,zone,locale) values(p_member,p_kind,p_slots,p_zone,p_locale);
  return 'ok';
end $$;

-- Member cancellation must always supply the authenticated member id.
-- Only the admin route may pass null, following its server-side allowlist check.
create or replace function public.destiny_decide_consultation(p_id uuid,p_owner uuid,p_action text,p_time timestamptz)
returns text language plpgsql security definer set search_path = pg_catalog, public as $$
declare item public.destiny_consultations%rowtype;
begin
  select * into item from public.destiny_consultations where id=p_id for update;
  if not found or (p_owner is not null and (item.member_id<>p_owner or p_action<>'cancel')) then return 'invalid'; end if;
  if item.status='pending' and clock_timestamp()>=all(item.slots) then return 'stale'; end if;
  if p_action='confirm' and item.status='pending' and p_time is not null and p_time=any(item.slots) and p_time>clock_timestamp() then
    update public.destiny_consultations set status='confirmed',scheduled_at=p_time,updated_at=clock_timestamp() where id=p_id;
  elsif p_action='decline' and item.status='pending' then
    update public.destiny_consultations set status='declined',updated_at=clock_timestamp() where id=p_id;
  elsif p_action='cancel' and (item.status='pending' or (item.status='confirmed' and item.scheduled_at>clock_timestamp())) then
    update public.destiny_consultations set status='cancelled',scheduled_at=null,updated_at=clock_timestamp() where id=p_id;
  else return 'stale'; end if;
  return 'ok';
exception when unique_violation then return 'busy';
end $$;

alter table public.destiny_first_reports enable row level security;
alter table public.destiny_consultations enable row level security;
revoke all on public.destiny_first_reports,public.destiny_consultations from public,anon,authenticated,service_role;
grant select on public.destiny_first_reports,public.destiny_consultations to service_role;
revoke all on function public.destiny_redeem_first_report(uuid,uuid),
  public.destiny_request_consultation(uuid,text,timestamptz[],text,text),
  public.destiny_decide_consultation(uuid,uuid,text,timestamptz) from public,anon,authenticated;
grant execute on function public.destiny_redeem_first_report(uuid,uuid),
  public.destiny_request_consultation(uuid,text,timestamptz[],text,text),
  public.destiny_decide_consultation(uuid,uuid,text,timestamptz) to service_role;
notify pgrst,'reload schema';
commit;
