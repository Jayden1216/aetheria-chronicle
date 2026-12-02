-- 적용 완료 (2026-12-02). 테스터별·세션별 요약 뷰.

drop view if exists public.aeth_play_summary;

create view public.aeth_play_summary with (security_invoker = true) as
select player_id,
       count(distinct session_id)                                                         as sessions,
       round(sum(coalesce(sec,0))/60.0, 1)                                                 as play_min,
       round(sum(case when cart='adv'           then coalesce(sec,0) else 0 end)/60.0, 1) as adv_min,
       round(sum(case when cart in ('sea','fish') then coalesce(sec,0) else 0 end)/60.0, 1) as sea_min,
       round(sum(case when cart='forge'         then coalesce(sec,0) else 0 end)/60.0, 1) as forge_min,
       round(sum(case when cart='tower'         then coalesce(sec,0) else 0 end)/60.0, 1) as tower_min,
       max((data->>'floor')::int) filter (where kind='milestone')                          as best_floor,
       min(created_at) as first_seen,
       max(created_at) as last_seen
from public.aeth_events
group by player_id;

create view public.aeth_session_summary with (security_invoker = true) as
select session_id, player_id,
       min(created_at) as started_at, max(created_at) as ended_at,
       round(sum(coalesce(sec,0))/60.0, 1) as play_min,
       count(*) filter (where kind='milestone') as milestones
from public.aeth_events
group by session_id, player_id;

revoke all on public.aeth_play_summary from anon, authenticated;
revoke all on public.aeth_session_summary from anon, authenticated;
