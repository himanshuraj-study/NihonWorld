create table public.kanji_progress (
  player uuid primary key references auth.users(id) on delete cascade,
  lesson_id text not null,
  question_ids text[] not null,
  answers text[] not null,
  best_scores jsonb not null default '{}'::jsonb
);
alter table public.kanji_progress enable row level security;
revoke all on public.kanji_progress from public, anon, authenticated;
grant select on public.kanji_progress to authenticated;
create policy "Read own Kanji progress" on public.kanji_progress
  for select to authenticated using ((select auth.uid()) = player);

-- Scores are private study records and do not grant XP or unlock shared features.
create function public.save_kanji_progress(target_lesson text, ordered_questions text[], submitted text[], score integer)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  result jsonb;
begin
  if me is null then raise exception 'Sign in required'; end if;
  if target_lesson is null or target_lesson not in ('nature','numbers','calendar','people','town','actions')
    or ordered_questions is null or submitted is null
    or cardinality(ordered_questions) > 8 or cardinality(submitted) > cardinality(ordered_questions)
    or (select count(distinct id) from unnest(ordered_questions) q(id)) <> cardinality(ordered_questions)
    or exists (select from unnest(ordered_questions) q(id) where id !~ '^[a-z]+:(meaning|reading)$')
    or exists (select from unnest(submitted) a(answer) where answer is null or length(answer) not between 1 and 40)
    or (score is not null and (cardinality(ordered_questions) <> 8 or cardinality(submitted) <> 8
      or score not in (0,13,25,38,50,63,75,88,100))) then
    raise exception 'Invalid Kanji checkpoint';
  end if;
  insert into public.kanji_progress as p(player, lesson_id, question_ids, answers, best_scores)
    values (me, target_lesson, ordered_questions, submitted,
      case when score is null then '{}'::jsonb else jsonb_build_object(target_lesson, score) end)
    on conflict (player) do update set lesson_id = excluded.lesson_id, question_ids = excluded.question_ids,
      answers = excluded.answers, best_scores = case when score is null then p.best_scores else
        jsonb_set(p.best_scores, array[target_lesson], to_jsonb(greatest(score, (p.best_scores ->> target_lesson)::integer))) end
    returning best_scores into result;
  return result;
end;
$$;
revoke all on function public.save_kanji_progress(text,text[],text[],integer) from public, anon, authenticated;
grant execute on function public.save_kanji_progress(text,text[],text[],integer) to authenticated;
