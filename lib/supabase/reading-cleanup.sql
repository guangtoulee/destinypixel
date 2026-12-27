-- Supabase only. Removing the expired room cascades solely to its messages.
begin;
set local lock_timeout = '5s';
create extension if not exists pg_cron;
select cron.schedule('dp-reading-room-cleanup-v1','*/10 * * * *',
  $job$delete from public.destiny_reading_rooms where expires <= now()$job$);
commit;
