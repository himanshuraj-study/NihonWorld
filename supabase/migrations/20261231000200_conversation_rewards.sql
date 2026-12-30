create table public.conversation_completions (
  user_id uuid not null references auth.users(id) on delete cascade,
  scene text not null,
  answers text not null,
  activity_day integer not null,
  primary key (user_id, scene),
  -- Each digit is a zero-based reply index, checked against the branching script.
  check (case scene
    when 'restaurant' then answers in ('010','012','020','022','200','202','210','212')
    when 'shop' then answers in ('101','102','121','122','201','202','211','212')
    when 'introductions' then answers in ('010','012','020','022','100','102','120','122')
    when 'station' then answers in ('000','002','010','012','210','212','220','222')
    when 'hotel' then answers in ('101','102','121','122','201','202','211','212')
    else false end)
);
alter table public.conversation_completions enable row level security;
revoke all on public.conversation_completions from public, anon, authenticated;
grant select on public.conversation_completions to authenticated;
create policy read_my_conversations on public.conversation_completions
  for select to authenticated using (user_id = (select auth.uid()));

create function public.complete_conversation(owner uuid, scene_id text, replies text, study_day integer)
returns boolean language plpgsql security definer set search_path = ''
as $$
declare
  required integer := case scene_id when 'station' then 1 when 'hotel' then 3 else 0 end;
begin
  if owner is null or owner is distinct from auth.uid() then
    raise exception 'Account mismatch';
  end if;
  if study_day not between 0 and (current_date - date '1970-01-01') + 1 then
    raise exception 'Invalid study day';
  end if;
  if required > (select count(*) from public.conversation_completions
    where user_id = owner and scene in ('restaurant','shop','introductions')) then
    raise exception 'Scene locked';
  end if;
  insert into public.conversation_completions(user_id, scene, answers, activity_day)
    values(owner, scene_id, replies, study_day)
    on conflict (user_id, scene) do nothing;
  return found;
end;
$$;
revoke all on function public.complete_conversation(uuid,text,text,integer) from public, anon;
grant execute on function public.complete_conversation(uuid,text,text,integer) to authenticated;
