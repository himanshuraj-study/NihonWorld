create table public.listening_progress (
  user_id uuid references auth.users on delete cascade,
  scene text not null,
  answers text not null default '' check (answers ~ '^[012]{0,2}$'),
  best integer not null default -1 check (best between -1 and 3),
  reviews jsonb not null default '{}',
  revision integer not null default 0,
  updated_at timestamptz not null default now(),
  primary key (user_id, scene)
);
alter table public.listening_progress enable row level security;
revoke all on public.listening_progress from public, anon, authenticated;
grant select on public.listening_progress to authenticated;
create policy own_listening on public.listening_progress for select to authenticated
  using (user_id = (select auth.uid()));

create function public.answer_listening(owner uuid, scene_id text, slot integer, choice integer,
  reviewing boolean, expected integer)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  solution text := case scene_id
    when 'cafe' then '120' when 'bus' then '201' when 'weekend' then '012'
    when 'fruit' then '021' when 'classroom' then '102' when 'lunch' then '210'
    when 'laundry' then '012' when 'ticket' then '120' when 'shift' then '201'
    when 'repair' then '021' when 'hike' then '102' when 'move' then '210' end;
  item public.listening_progress;
  attempt text;
  score integer;
  today date := (now() at time zone 'UTC')::date;
  due date;
  stage integer;
begin
  if owner is null or owner is distinct from auth.uid() then raise exception 'Account mismatch'; end if;
  if solution is null or slot is null or slot not between 0 and 2 or choice is null
    or choice not between 0 and 2 or reviewing is null then raise exception 'Invalid answer'; end if;
  insert into public.listening_progress(user_id, scene) values(owner, scene_id) on conflict do nothing;
  select * into item from public.listening_progress where user_id = owner and scene = scene_id for update;
  if item.revision is distinct from expected then raise exception 'Stale listening progress'; end if;
  due := (item.reviews -> slot::text ->> 'due')::date;
  if reviewing then
    if due is null or due > today then raise exception 'Review unavailable'; end if;
  else
    if length(item.answers) <> slot then raise exception 'Wrong question'; end if;
    attempt := item.answers || choice::text;
    if length(attempt) = 3 then
      select count(*) into score from generate_series(1,3) as t(i)
        where substr(attempt,i,1) = substr(solution,i,1);
      item.best := greatest(item.best, score);
      attempt := '';
    end if;
    item.answers := attempt;
  end if;
  if substr(solution,slot+1,1) <> choice::text then
    item.reviews := item.reviews || jsonb_build_object(slot::text,jsonb_build_object('stage',0,'due',today));
  elsif due <= today then
    stage := (item.reviews -> slot::text ->> 'stage')::integer;
    if stage >= 4 then
      item.reviews := item.reviews - slot::text;
    else
      item.reviews := item.reviews || jsonb_build_object(slot::text,
        jsonb_build_object('stage',stage+1,'due',today + (array[1,3,7,14])[stage+1]));
    end if;
  end if;
  update public.listening_progress set answers = item.answers, best = item.best, reviews = item.reviews,
    revision = revision + 1, updated_at = clock_timestamp()
    where user_id = owner and scene = scene_id returning * into item;
  return to_jsonb(item) - 'user_id';
end;
$$;
revoke all on function public.answer_listening(uuid,text,integer,integer,boolean,integer) from public, anon;
grant execute on function public.answer_listening(uuid,text,integer,integer,boolean,integer) to authenticated;
