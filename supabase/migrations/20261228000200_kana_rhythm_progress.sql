-- Grade rhythm lessons while preserving the existing progress tables and rows.
create or replace function public.save_hiragana_progress(owner uuid, payload jsonb)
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
      (10, 'hiragana-final-kana', array['n','wa','wo']),
      (11, 'hiragana-g-row', array['ga','gi','gu','ge','go']),
      (12, 'hiragana-z-row', array['za','ji','zu','ze','zo']),
      (13, 'hiragana-d-row', array['da','ji','zu','de','do']),
      (14, 'hiragana-b-row', array['ba','bi','bu','be','bo']),
      (15, 'hiragana-p-row', array['pa','pi','pu','pe','po']),
      (16, 'hiragana-yoon-basics', array['kya','kyu','kyo','sha','shu','sho']),
      (17, 'hiragana-yoon-more', array['cha','chu','cho','ja','ju','jo']),
      (18, 'hiragana-small-tsu', array['kite','kitte','saka','sakka','kippu']),
      (19, 'hiragana-long-vowels', array['obasan','obaasan','ojisan','ojiisan','koori'])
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

create or replace function public.save_katakana_progress(target_row text, submitted text[])
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  expected text[];
  reading_pattern text := case when target_row in ('hiragana-small-tsu', 'hiragana-long-vowels')
    then '^[a-z]{1,12}$' else '^[a-z]{1,3}$' end;
  score integer;
  result jsonb;
begin
  if me is null then raise exception 'Sign in required'; end if;
  expected := case target_row
    when 'hiragana-vowels' then array['a','i','u','e','o']
    when 'hiragana-k-row' then array['ka','ki','ku','ke','ko']
    when 'hiragana-s-row' then array['sa','shi','su','se','so']
    when 'hiragana-t-row' then array['ta','chi','tsu','te','to']
    when 'hiragana-n-row' then array['na','ni','nu','ne','no']
    when 'hiragana-h-row' then array['ha','hi','fu','he','ho']
    when 'hiragana-m-row' then array['ma','mi','mu','me','mo']
    when 'hiragana-y-row' then array['ya','yu','yo']
    when 'hiragana-r-row' then array['ra','ri','ru','re','ro']
    when 'hiragana-final-kana' then array['wa','wo','n']
    when 'hiragana-g-row' then array['ga','gi','gu','ge','go']
    when 'hiragana-z-row' then array['za','ji','zu','ze','zo']
    when 'hiragana-d-row' then array['da','ji','zu','de','do']
    when 'hiragana-b-row' then array['ba','bi','bu','be','bo']
    when 'hiragana-p-row' then array['pa','pi','pu','pe','po']
    when 'hiragana-yoon-basics' then array['kya','kyu','kyo','sha','shu','sho']
    when 'hiragana-yoon-more' then array['cha','chu','cho','ja','ju','jo']
    when 'hiragana-small-tsu' then array['kappu','katto','beddo','baggu','sakkaa']
    when 'hiragana-long-vowels' then array['biru','biiru','keeki','koohii','takushii']
  end;
  if expected is null or cardinality(submitted) > cardinality(expected)
    or exists (select from unnest(submitted) a where a is null or a !~ reading_pattern) then
    raise exception 'Invalid Katakana checkpoint';
  end if;
  if cardinality(submitted) = cardinality(expected) then
    select round(count(*) * 100.0 / cardinality(expected))::integer into score
      from unnest(submitted) with ordinality as a(answer, pos) where a.answer = expected[a.pos::integer];
  end if;
  insert into public.katakana_progress as p(player, row_id, answers, best_scores)
    values (me, target_row, submitted, case when score is null then '{}'::jsonb else jsonb_build_object(target_row, score) end)
    on conflict (player) do update set row_id = excluded.row_id, answers = excluded.answers,
      best_scores = case when score is null then p.best_scores else
        jsonb_set(p.best_scores, array[target_row], to_jsonb(greatest(score, (p.best_scores ->> target_row)::integer))) end
    returning best_scores into result;
  return result;
end;
$$;
revoke all on function public.save_katakana_progress(text,text[]) from public, anon, authenticated;
grant execute on function public.save_katakana_progress(text,text[]) to authenticated;
