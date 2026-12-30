create table public.grammar_progress (
  user_id uuid references auth.users(id) on delete cascade,
  lesson text not null,
  answers text not null check (answers ~ '^[012]{4}$'),
  score integer not null check (score in (0,25,50,75,100)),
  activity_day integer not null,
  primary key (user_id, lesson)
);
alter table public.grammar_progress enable row level security;
revoke all on public.grammar_progress from public, anon, authenticated;
grant select on public.grammar_progress to authenticated;
create policy read_my_grammar on public.grammar_progress
  for select to authenticated using (user_id = (select auth.uid()));

create function public.save_grammar_attempt(owner uuid, lesson_id text, responses text, study_day integer)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  lessons text[] := array['topic','question','possession','object','place','time'];
  keys text[] := array['1201','0120','2012','1021','2101','0212'];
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
