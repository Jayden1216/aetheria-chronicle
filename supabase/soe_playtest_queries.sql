-- 쇠 먹는 밤 플레이테스트 분석 (Supabase SQL 편집기에서 실행)

-- 1. 전체 요약: 테스터 수, 세션 수, 평균·중앙 플레이 시간(분), 끝까지 간 비율
select count(distinct player_id) testers, count(*) sessions,
  round(avg(play_sec)/60.0,1) avg_min, round((percentile_cont(.5) within group (order by play_sec))::numeric/60,1) median_min,
  round(100.0*count(ending)/count(*),1) ending_pct
from soe_session_summary where ver like 'soe-%';

-- 2. 이탈 구간: 결말 없이 끝난 세션이 마지막으로 있던 화면과 주차
select last_scr, last_week, sessions from soe_dropoff order by sessions desc, last_week;

-- 3. 주차별 생존 곡선: 각 주에 도달한 테스터 수
select week, count(distinct player_id) players from soe_events
where name='week_start' group by week order by week;

-- 4. 주차별 결과: 할당량 성공률, 평균 망치질·신명·부러짐
select week, count(*) n, round(100.0*avg((data->>'ok')::boolean::int),0) ok_pct,
  round(avg((data->>'hits')::int),1) hits, round(avg((data->>'fev')::int),1) fevers, round(avg((data->>'brk')::int),1) breaks
from soe_events where name='week_end' group by week order by week;

-- 5. 결말 분포
select data->>'kind' ending, count(*) from soe_events where name='ending' group by 1 order by 2 desc;

-- 6. 인트로를 건너뛴 비율, 튜토리얼을 끝낸 비율
select round(100.0*avg(skipped_intro::int),0) skip_intro_pct from soe_session_summary;
select count(distinct player_id) filter (where name='tutorial_done') tut_done, count(distinct player_id) filter (where name='title_new') started from soe_events;

-- 7. 테스터별: 총 플레이 시간, 재접속 횟수, 최고 도달 주
select * from soe_player_summary order by play_sec desc;
