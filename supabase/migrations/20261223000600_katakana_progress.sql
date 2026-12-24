create table public.katakana_progress (
  player uuid primary key references auth.users(id) on delete cascade,
  row_id text not null,
  answers text[],
  best_scores jsonb not null default '{}'::jsonb
);
alter table public.katakana_progress enable row level security;
revoke all on public.katakana_progress from public, anon, authenticated;
grant select on public.katakana_progress to authenticated;
create policy "Read own Katakana progress" on public.katakana_progress
  for select to authenticated using ((select auth.uid()) = player);

create function public.save_katakana_progress(target_row text, submitted text[])
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  expected text[];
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
  end;
  if expected is null or cardinality(submitted) > cardinality(expected)
    or exists (select from unnest(submitted) a where a is null or a !~ '^[a-z]{1,3}$') then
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
