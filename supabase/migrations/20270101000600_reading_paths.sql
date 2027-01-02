create or replace function public.save_reading_progress(owner uuid, story_id text, responses text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  solution text := case story_id when 'breakfast' then '1021' when 'umbrella' then '0210' when 'picnic' then '2012'
    when 'bakery' then '1201'
    when 'library' then '2010'
    when 'train' then '0122'
    when 'parcel' then '1020'
    when 'garden' then '2110'
    when 'cinema' then '0212'
    when 'bike' then '1120'
    when 'festival' then '2001'
    when 'letter' then '0211' end;
  result integer := -1;
begin
  if owner is null or owner is distinct from auth.uid() then raise exception 'Account mismatch'; end if;
  if solution is null or responses is null or responses !~ '^[012]{0,4}$' then raise exception 'Invalid checkpoint'; end if;
  if length(responses) = 4 then
    select count(*) into result from generate_series(1,4) as t(i)
      where substr(responses,i,1) = substr(solution,i,1);
  end if;
  insert into public.reading_progress as old (user_id,story,answers,best)
    values(owner,story_id,responses,result)
    on conflict (user_id,story) do update set answers = excluded.answers,
      best = greatest(old.best,excluded.best), updated_at = now()
    returning best into result;
  return result;
end;
$$;
revoke all on function public.save_reading_progress(uuid,text,text) from public, anon;
grant execute on function public.save_reading_progress(uuid,text,text) to authenticated;
