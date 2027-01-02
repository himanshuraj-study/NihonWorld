alter table public.grammar_reviews drop constraint grammar_reviews_lesson_check,
  add constraint grammar_reviews_lesson_check check (lesson in ('topic','question','possession','object','place','time','exist','polite','describe','request','ongoing','desire','experience','sequence','simultaneous','ability','obligation','advice','appearance','hearsay','condition','purpose','contrast','decision'));

create or replace function public.save_grammar_attempt(owner uuid, lesson_id text, responses text, study_day integer)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  lessons text[] := array['topic','question','possession','object','place','time','exist','polite','describe','request','ongoing','desire','experience','sequence','simultaneous','ability','obligation','advice','appearance','hearsay','condition','purpose','contrast','decision'];
  keys text[] := array['1201','0120','2012','1021','2101','0212','0120','0221','1201','2110','2012','2110','0120','1002','1201','1002','2012','0221','0120','0221','1201','2110','2012','2110'];
  idx integer := array_position(lessons, lesson_id);
  result integer;
begin
  if owner is null or owner is distinct from auth.uid() then raise exception 'Account mismatch'; end if;
  if idx is null or responses is null or responses !~ '^[012]{4}$'
    or study_day is null or study_day not between 0 and (current_date - date '1970-01-01') + 1
    then raise exception 'Invalid attempt'; end if;
  if idx > 1 and not exists(select 1 from public.grammar_progress
    where user_id = owner and lesson = lessons[idx-1] and score >= 70)
    then raise exception 'Locked lesson'; end if;
  select count(*) * 25 into result from generate_series(1,4) as t(i)
    where substr(responses,i,1) = substr(keys[idx],i,1);
  insert into public.grammar_progress as old (user_id,lesson,answers,score,activity_day)
    values(owner,lesson_id,responses,result,study_day)
    on conflict (user_id,lesson) do update set
      answers = excluded.answers, score = excluded.score,
      activity_day = case when old.score >= 70 then old.activity_day else excluded.activity_day end
    where old.score < excluded.score;
end;
$$;
revoke all on function public.save_grammar_attempt(uuid,text,text,integer) from public, anon;
grant execute on function public.save_grammar_attempt(uuid,text,text,integer) to authenticated;
