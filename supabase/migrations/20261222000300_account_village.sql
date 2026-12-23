-- One monotonic checkpoint per player and quest. Imported activity also counts as completion.
create table public.village_memory (
  user_id uuid references auth.users(id) on delete cascade,
  quest_id text check (quest_id in ('village-noticeboard','village-trail-cards')),
  restored integer not null check (restored between 1 and 3),
  primary key (user_id, quest_id)
);
alter table public.village_memory enable row level security;
revoke all on public.village_memory from public, anon, authenticated;
grant select on public.village_memory to authenticated;
create policy "Read own village memory" on public.village_memory
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.save_village_words(owner uuid, quest text, answers text[], study_day integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  required_lesson text;
  activity text;
  expected text[];
  n integer := cardinality(answers);
  first_win boolean;
begin
  if auth.uid() is null or auth.uid() is distinct from owner then
    raise exception 'Wrong player';
  end if;
  case quest
    when 'village-noticeboard' then
      required_lesson := 'hiragana-vowels';
      activity := 'noticeboard';
      expected := array['あ','え','う'];
    when 'village-trail-cards' then
      required_lesson := 'hiragana-k-row';
      activity := 'trail';
      expected := array['く','こ','き'];
    else raise exception 'Unknown quest';
  end case;
  if n is null or n not between 1 and 3 or answers is distinct from expected[1:n] then
    raise exception 'Invalid words';
  end if;
  if not exists (select 1 from public.hiragana_progress
      where user_id = owner and lesson_id = required_lesson and best_score >= 70) then
    raise exception 'Lesson required';
  end if;

  insert into public.village_memory as m values (owner, quest, n)
    on conflict (user_id, quest_id) do update set restored = greatest(m.restored, excluded.restored);
  if n < 3 then return false; end if;
  -- The upsert serializes competing finishes, including on different local dates.
  select not exists (select 1 from public.account_activity_days
    where user_id = owner and source = activity) into first_win;
  insert into public.account_activity_days (user_id, source, activity_day)
    values (owner, activity, study_day) on conflict do nothing;
  return first_win;
end;
$$;
revoke all on function public.save_village_words(uuid,text,text[],integer) from public, anon;
grant execute on function public.save_village_words(uuid,text,text[],integer) to authenticated;
