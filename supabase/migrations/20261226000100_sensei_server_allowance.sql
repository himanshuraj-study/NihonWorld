-- Call only from a trusted backend after verifying the learner's session.
-- Zero means the fifth request was reserved. Minus one means quota exhausted.
create function public.reserve_sensei_request(learner_id uuid)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  remaining integer;
begin
  if learner_id is null then
    raise exception 'Learner required';
  end if;

  insert into public.sensei_daily as usage (learner, study_day, used)
    values (learner_id, today, 1)
    on conflict (learner, study_day) do update set used = usage.used + 1
    where usage.used < 5 returning 5 - used into remaining;
  return coalesce(remaining, -1);
end;
$$;

revoke all on function public.reserve_sensei_request(uuid) from public, anon, authenticated;
grant execute on function public.reserve_sensei_request(uuid) to service_role;

-- Share the existing counter with the scripted preview during rollout.
create or replace function public.sensei_allowance(owner uuid, action text)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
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
  return public.reserve_sensei_request(owner);
end;
$$;
