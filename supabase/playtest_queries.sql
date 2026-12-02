-- 플레이테스트 분석용 쿼리 (Supabase SQL Editor에서 실행)

-- 1) 테스터별 총 플레이 시간·세션 수·최고 층
select * from public.aeth_play_summary order by play_min desc;

-- 2) 재방문: 서로 다른 날짜에 2번 이상 접속한 테스터 비율
with d as (
  select player_id, count(distinct (created_at at time zone 'Asia/Seoul')::date) as days
  from public.aeth_events group by player_id
)
select count(*) filter (where days >= 2) as returned, count(*) as testers,
       round(100.0 * count(*) filter (where days >= 2) / nullif(count(*),0), 1) as return_pct
from d;

-- 3) 한 세션에서 전투 2판 이상 한 테스터 (계속할지 판단 기준)
select player_id, session_id, count(*) as battles
from public.aeth_events
where kind = 'milestone' and data->>'m' in ('win','lose')
group by player_id, session_id
having count(*) >= 2;

-- 4) 어디서 많이 죽나 (층별 패배 수)
select (data->>'floor')::int as floor, data->>'kind' as kind, count(*)
from public.aeth_events
where kind = 'milestone' and data->>'m' = 'lose'
group by 1, 2 order by 1;

-- 5) 미니게임별 체류 시간 합계(분)
select cart, round(sum(sec)/60.0, 1) as minutes
from public.aeth_events group by cart order by minutes desc;

-- 6) 의견 모아 보기
select created_at at time zone 'Asia/Seoul' as at, nickname, rating, best, replay,
       round(play_sec/60.0, 1) as play_min, message
from public.aeth_feedback order by created_at desc;
