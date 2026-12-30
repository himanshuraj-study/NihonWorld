create table public.sensei_explanation_requests (
  learner uuid not null references auth.users(id) on delete cascade,
  request_id uuid not null,
  study_day date not null,
  primary key (learner, request_id)
);
create index sensei_explanation_requests_day on public.sensei_explanation_requests (study_day);
alter table public.sensei_explanation_requests enable row level security;
revoke all on public.sensei_explanation_requests from public, anon, authenticated;

-- Returns the remaining learner allowance, or a negative result before dispatch.
create function public.reserve_sensei_explanation(learner_id uuid, request_id uuid)
returns integer language plpgsql security definer set search_path = ''
as $$
declare
  today date := (statement_timestamp() at time zone 'UTC')::date;
  remaining integer;
begin
  if learner_id is null or request_id is null then raise exception 'Learner and request required'; end if;
  perform pg_advisory_xact_lock(hashtextextended('sensei-explanation:' || today::text, 0));
  if exists (select 1 from public.sensei_explanation_requests r where r.learner = $1 and r.request_id = $2) then
    return -2;
  end if;
  if (select count(*) from public.sensei_explanation_requests r where r.study_day = today) >= 100 then
    return -3;
  end if;
  remaining := public.reserve_sensei_request(learner_id);
  if remaining < 0 then return remaining; end if;
  insert into public.sensei_explanation_requests (learner, request_id, study_day) values ($1, $2, today);
  return remaining;
end;
$$;

revoke all on function public.reserve_sensei_explanation(uuid, uuid) from public, anon, authenticated;
grant execute on function public.reserve_sensei_explanation(uuid, uuid) to service_role;
