-- 에테리아 연대기 플레이테스트 기록 (이미 적용됨: 프로젝트 hyhgcbqwmhsgejtnoyrd)
-- 게임 클라이언트는 publishable(anon) 키로 insert만 할 수 있고, 조회·수정·삭제는 막혀 있다.

create table public.aeth_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id text not null check (char_length(player_id) between 8 and 64),
  session_id text not null check (char_length(session_id) between 8 and 64),
  kind text not null check (kind in ('start','beat','end','milestone')),
  cart text check (char_length(cart) <= 24),
  sec int check (sec between 0 and 600),
  data jsonb check (pg_column_size(data) <= 2000),
  ver text check (char_length(ver) <= 32),
  ua text check (char_length(ua) <= 300)
);
create index aeth_events_player_idx on public.aeth_events (player_id, created_at);
create index aeth_events_session_idx on public.aeth_events (session_id);

create table public.aeth_feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  player_id text not null check (char_length(player_id) between 8 and 64),
  session_id text check (char_length(session_id) <= 64),
  nickname text check (char_length(nickname) <= 30),
  rating int check (rating between 1 and 5),
  best text check (char_length(best) <= 24),
  replay text check (replay in ('yes','maybe','no')),
  message text check (char_length(message) <= 2000),
  play_sec int check (play_sec >= 0),
  ver text check (char_length(ver) <= 32),
  ua text check (char_length(ua) <= 300)
);

alter table public.aeth_events enable row level security;
alter table public.aeth_feedback enable row level security;
create policy "anon insert events" on public.aeth_events for insert to anon, authenticated with check (true);
create policy "anon insert feedback" on public.aeth_feedback for insert to anon, authenticated with check (true);
revoke select, update, delete on public.aeth_events from anon, authenticated;
revoke select, update, delete on public.aeth_feedback from anon, authenticated;
grant insert on public.aeth_events to anon, authenticated;
grant insert on public.aeth_feedback to anon, authenticated;
