create table public.side_quest_stamps (
  user_id uuid references auth.users(id) on delete cascade,
  quest_id text not null,
  activity_day integer not null,
  primary key (user_id, quest_id)
);
alter table public.side_quest_stamps enable row level security;
revoke all on public.side_quest_stamps from public, anon, authenticated;
grant select on public.side_quest_stamps to authenticated;
create policy "Read own stamps" on public.side_quest_stamps for select
  to authenticated using ((select auth.uid()) = user_id);

create function public.finish_side_quest(owner uuid, quest text, answers text[], study_day integer)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  expected text[];
  today integer := (now() at time zone 'UTC')::date - date '1970-01-01';
begin
  if auth.uid() is null or auth.uid() is distinct from owner then raise exception 'Wrong player'; end if;
  case quest
    when 'bakery' then expected := array['Bread','Two apples','Add water'];
    when 'garden' then expected := array['Turn right','Look under the tree','Water the red flowers'];
    when 'festival' then expected := array['Saturday','6 pm','In front of school'];
    when 'cafe' then expected := array['Hot tea','No sugar','Serve here'];
    when 'konbini' then expected := array['Three rice balls','One bag','Pay by card'];
    else raise exception 'Unknown side quest';
  end case;
  if answers is distinct from expected or study_day is null or study_day not between today - 1 and today + 1 then
    raise exception 'Invalid side quest submission';
  end if;
  insert into public.side_quest_stamps values(owner, quest, study_day) on conflict do nothing;
  return found;
end;
$$;
revoke all on function public.finish_side_quest(uuid,text,text[],integer) from public, anon;
grant execute on function public.finish_side_quest(uuid,text,text[],integer) to authenticated;
