create table public.hiragana_progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  lesson_id text not null,
  best_score integer not null check (best_score between 0 and 100),
  primary key (user_id, lesson_id)
);

alter table public.hiragana_progress enable row level security;
revoke all on public.hiragana_progress from public, anon, authenticated;
grant select on public.hiragana_progress to authenticated;
create policy "Read own Hiragana progress" on public.hiragana_progress
  for select to authenticated using ((select auth.uid()) = user_id);

-- Account assessments send answers. Imported scores are self-reported study data.
create function public.save_hiragana_progress(owner uuid, payload jsonb)
returns void language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  scores jsonb := payload -> 'import_scores';
  answers jsonb := payload -> 'answers';
  catalog record;
  previous_score integer := 100;
  score integer;
begin
  if uid is null or uid is distinct from owner then
    raise exception 'Sign in to the selected account' using errcode = '42501';
  end if;
  if scores is not null then
    if jsonb_typeof(scores) <> 'object' or answers is not null then
      raise exception 'Invalid lesson import';
    end if;
  elsif jsonb_typeof(answers) is distinct from 'array' or not coalesce(payload ->> 'lesson_id' like 'hiragana-%', false) then
    raise exception 'Invalid assessment';
  end if;

  -- Serialize prerequisite checks with other writes for this account.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(uid::text, 0));
  for catalog in
    select * from (values
      (1, 'hiragana-vowels', array['u','a','o','i','e']),
      (2, 'hiragana-k-row', array['ke','ki','ko','ka','ku']),
      (3, 'hiragana-s-row', array['shi','so','sa','se','su']),
      (4, 'hiragana-t-row', array['tsu','ta','te','to','chi']),
      (5, 'hiragana-n-row', array['ne','ni','no','nu','na']),
      (6, 'hiragana-h-row', array['fu','ho','hi','ha','he']),
      (7, 'hiragana-m-row', array['mo','mu','ma','me','mi']),
      (8, 'hiragana-y-row', array['yu','yo','ya']),
      (9, 'hiragana-r-row', array['re','ra','ro','ri','ru']),
      (10, 'hiragana-final-kana', array['n','wa','wo'])
    ) as lessons(sequence, id, expected) order by sequence
  loop
    score := null;
    if scores is not null and previous_score >= 70 then
      if jsonb_typeof(scores -> catalog.id) = 'number' then
        score := (select round(i * 100.0 / cardinality(catalog.expected))::integer
                  from generate_series(0, cardinality(catalog.expected)) as i
                  where round(i * 100.0 / cardinality(catalog.expected)) = (scores ->> catalog.id)::numeric);
      end if;
    elsif scores is null and payload ->> 'lesson_id' = catalog.id then
      if previous_score < 70 or jsonb_array_length(answers) <> cardinality(catalog.expected) then
        raise exception 'This assessment cannot be saved';
      end if;
      select round(count(*) * 100.0 / cardinality(catalog.expected))::integer into score
      from jsonb_array_elements_text(answers) with ordinality as submitted(reading, position)
      where submitted.reading = catalog.expected[submitted.position::integer];
    end if;
    if score is not null then
      insert into public.hiragana_progress as existing (user_id, lesson_id, best_score)
        values (uid, catalog.id, score)
        on conflict (user_id, lesson_id) do update set best_score = greatest(existing.best_score, excluded.best_score);
    end if;
    if scores is null and score is not null then return; end if;
    previous_score := coalesce((
      select row.best_score from public.hiragana_progress as row
      where row.user_id = uid and row.lesson_id = catalog.id
    ), 0);
  end loop;
  if scores is null then raise exception 'Unknown lesson'; end if;
end;
$$;
revoke all on function public.save_hiragana_progress(uuid, jsonb) from public, anon, authenticated;
grant execute on function public.save_hiragana_progress(uuid, jsonb) to authenticated;
