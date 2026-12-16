create table public.sensei_daily (
  learner uuid references auth.users(id) on delete cascade,
  study_day date,
  used integer not null check (used between 1 and 5),
  primary key (learner, study_day)
);
alter table public.sensei_daily enable row level security;
revoke all on public.sensei_daily from public, anon, authenticated;

-- Read with 'status'. Zero means the fifth request succeeded, -1 means denied.
create function public.sensei_allowance(owner uuid, action text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  remaining integer;
begin
  if owner is null or owner is distinct from auth.uid() then
    raise exception 'Account mismatch';
  end if;
  if action = 'status' then
    return 5 - coalesce((select used from public.sensei_daily
      where learner = owner and study_day = today), 0);
  end if;
  if action is null or action not in ('chat', 'quiz', 'voice') then
    raise exception 'Unknown request';
  end if;
  insert into public.sensei_daily as usage (learner, study_day, used)
    values (owner, today, 1)
    on conflict (learner, study_day) do update set used = usage.used + 1
    where usage.used < 5 returning 5 - used into remaining;
  return coalesce(remaining, -1);
end;
$$;
revoke all on function public.sensei_allowance(uuid, text) from public, anon;
grant execute on function public.sensei_allowance(uuid, text) to authenticated;
