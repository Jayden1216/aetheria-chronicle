-- 쇠 먹는 밤 플레이테스트 기록 (이미 적용됨: 프로젝트 hyhgcbqwmhsgejtnoyrd, 마이그레이션 soe_playtest)
-- 게임 클라이언트(soe/index.html)는 publishable 키로 insert만 한다. 조회는 대시보드나 service role로만.
create table public.soe_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id text not null check (char_length(player_id) between 8 and 64),
  session_id text not null check (char_length(session_id) between 8 and 64),
  kind text not null check (kind in ('start','beat','end','step')),
  name text check (char_length(name) <= 40),
  scr text check (char_length(scr) <= 40),
  week int check (week between 0 and 40),
  sec int check (sec between 0 and 600),
  data jsonb check (pg_column_size(data) <= 2000),
  ver text check (char_length(ver) <= 32),
  ua text check (char_length(ua) <= 300)
);
create index soe_events_player_idx on public.soe_events (player_id, created_at);
create index soe_events_session_idx on public.soe_events (session_id, created_at);
alter table public.soe_events enable row level security;
create policy "anon insert soe events" on public.soe_events for insert to anon, authenticated with check (true);
revoke select, update, delete on public.soe_events from anon, authenticated;
grant insert on public.soe_events to anon, authenticated;

create view public.soe_session_summary with (security_invoker = true) as
select session_id, min(player_id) as player_id, min(created_at) as started_at, max(created_at) as last_at,
  coalesce(sum(sec) filter (where kind in ('beat','end')),0) as play_sec, max(week) as max_week,
  (array_agg(scr order by created_at desc, id desc))[1] as last_scr,
  (array_agg(week order by created_at desc, id desc))[1] as last_week,
  (array_agg(name order by created_at desc, id desc) filter (where kind='step'))[1] as last_step,
  (array_agg(data->>'kind' order by created_at desc) filter (where name='ending'))[1] as ending,
  bool_or(name='intro_skip') as skipped_intro, min(ver) as ver
from public.soe_events group by session_id;
create view public.soe_player_summary with (security_invoker = true) as
select player_id, count(*) as sessions, sum(play_sec) as play_sec, max(max_week) as max_week,
  min(started_at) as first_at, max(last_at) as last_at, count(ending) as endings
from public.soe_session_summary group by player_id;
create view public.soe_dropoff with (security_invoker = true) as
select last_scr, last_week, count(*) as sessions from public.soe_session_summary
where ending is null group by last_scr, last_week;
revoke all on public.soe_session_summary, public.soe_player_summary, public.soe_dropoff from anon, authenticated;
