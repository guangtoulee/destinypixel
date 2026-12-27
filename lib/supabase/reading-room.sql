-- After member-benefits.sql. The server supplies the identity and desk role, never the browser.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
create table if not exists public.destiny_reading_rooms (
  booking uuid primary key references public.destiny_consultations(id) on delete cascade,
  reader_id uuid references public.destiny_members(id),
  guest_lang text check (guest_lang in ('en','zh','zh-TW','ja','ko','fr','es','pt','de')),
  reader_seen timestamptz,
  guest_seen timestamptz,
  started timestamptz,
  paused timestamptz,
  breaks interval not null default interval '0 seconds',
  expires timestamptz not null
);
create table if not exists public.destiny_reading_messages (
  seq bigint generated always as identity primary key,
  booking uuid not null references public.destiny_reading_rooms(booking) on delete cascade,
  sent_at timestamptz not null default clock_timestamp(),
  by_reader boolean not null,
  nonce uuid not null,
  lang text not null,
  original text not null check (char_length(original) between 1 and 600),
  translation text not null check (char_length(translation) between 1 and 1800),
  unique(booking,by_reader,nonce)
);
create index if not exists destiny_messages_room_seq on public.destiny_reading_messages(booking,seq);
create index if not exists destiny_rooms_expiry on public.destiny_reading_rooms(expires);
alter table public.destiny_reading_rooms enable row level security;
alter table public.destiny_reading_messages enable row level security;
revoke all on public.destiny_reading_rooms,public.destiny_reading_messages from public,anon,authenticated,service_role;

create or replace function public.destiny_reading_sync(
  p_booking uuid, p_actor uuid, p_reader boolean, p_op text, p_lang text, p_after bigint,
  p_nonce uuid, p_text text, p_translation text
) returns jsonb language plpgsql security definer set search_path=pg_catalog,public as $$
declare
  b public.destiny_consultations%rowtype;
  r public.destiny_reading_rooms%rowtype;
  ts timestamptz;
  deadline timestamptz;
  items jsonb;
  duplicate boolean := false;
begin
  if p_actor is null or p_reader is null or p_op is null or p_op not in ('join','sync','check','send','pause','resume')
    or p_after is null or p_after<0 then return '{"code":"invalid"}'; end if;
  select * into b from public.destiny_consultations where id=p_booking for update;
  if not found or b.status<>'confirmed' or b.scheduled_at is null
    or (p_reader and b.member_id=p_actor) or (not p_reader and b.member_id<>p_actor)
    then return '{"code":"denied"}'; end if;
  ts:=clock_timestamp();
  deadline:=b.scheduled_at+case when b.kind='intro' then interval '10 minutes' else interval '30 minutes' end;
  if ts<b.scheduled_at then return '{"code":"early"}'; end if;
  if ts>=deadline then return '{"code":"ended"}'; end if;
  if p_op='join' then
    if not p_reader and (p_lang is null or p_lang not in ('en','zh','zh-TW','ja','ko','fr','es','pt','de'))
      then return '{"code":"invalid"}'; end if;
    insert into public.destiny_reading_rooms(booking,expires) values(b.id,deadline) on conflict do nothing;
  end if;
  select * into r from public.destiny_reading_rooms where booking=b.id for update;
  if not found then return '{"code":"join"}'; end if;
  if p_reader and r.reader_id is not null and r.reader_id<>p_actor then return '{"code":"occupied"}'; end if;
  if p_op='join' then
    if p_reader then r.reader_id:=p_actor; else r.guest_lang:=p_lang; end if;
    if r.started is null and r.reader_id is not null and r.guest_lang is not null then r.started:=ts; end if;
  elsif (p_reader and r.reader_id is null) or (not p_reader and r.guest_lang is null) then
    return '{"code":"join"}';
  end if;
  if p_op in ('pause','resume') then
    if not p_reader or r.started is null then return '{"code":"denied"}'; end if;
    if p_op='pause' and r.paused is null then r.paused:=ts;
    elsif p_op='resume' and r.paused is not null then
      r.breaks:=r.breaks+(ts-r.paused); r.paused:=null;
    end if;
  end if;
  if p_op in ('check','send') then
    if r.started is null then return '{"code":"waiting"}'; end if;
    if p_lang is distinct from r.guest_lang then return '{"code":"language"}'; end if;
    select exists(select 1 from public.destiny_reading_messages
      where booking=b.id and by_reader=p_reader and nonce=p_nonce) into duplicate;
    if p_op='send' and not duplicate then
      if p_nonce is null or coalesce(length(trim(p_text)),0) not between 1 and 600
        or coalesce(length(trim(p_translation)),0) not between 1 and 1800 then return '{"code":"invalid"}'; end if;
      insert into public.destiny_reading_messages(booking,by_reader,nonce,lang,original,translation)
        values(b.id,p_reader,p_nonce,r.guest_lang,p_text,p_translation);
    end if;
  end if;
  if p_reader then r.reader_seen:=ts; else r.guest_seen:=ts; end if;
  if p_op<>'sync' or coalesce((select case when p_reader then reader_seen else guest_seen end
    from public.destiny_reading_rooms where booking=b.id),'-infinity') < ts-interval '10 seconds' then
    update public.destiny_reading_rooms set reader_id=r.reader_id,guest_lang=r.guest_lang,reader_seen=r.reader_seen,
      guest_seen=r.guest_seen,started=r.started,paused=r.paused,breaks=r.breaks where booking=b.id;
  end if;
  select coalesce(jsonb_agg(m order by m.seq),'[]') into items from (
    select seq,sent_at,by_reader,nonce,lang,original,translation from public.destiny_reading_messages
    where booking=b.id and seq>p_after order by seq limit 60
  ) m;
  return jsonb_build_object('code','ok','messages',items,'lang',r.guest_lang,'duplicate',duplicate,
    'online',coalesce((case when p_reader then r.guest_seen else r.reader_seen end)>ts-interval '25 seconds',false),
    'started',r.started is not null,'paused',r.paused is not null,'now',floor(extract(epoch from ts)*1000),
    'end',floor(extract(epoch from deadline)*1000),
    'elapsed',coalesce(floor(extract(epoch from (coalesce(r.paused,ts)-r.started-r.breaks))*1000),0));
end $$;
revoke all on function public.destiny_reading_sync(uuid,uuid,boolean,text,text,bigint,uuid,text,text) from public,anon,authenticated;
grant execute on function public.destiny_reading_sync(uuid,uuid,boolean,text,text,bigint,uuid,text,text) to service_role;
notify pgrst,'reload schema';
commit;
