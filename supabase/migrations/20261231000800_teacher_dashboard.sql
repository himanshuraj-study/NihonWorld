-- Only retain the latest UTC day of each action, never a sequence of visits.
create table public.material_activity (
  learner uuid references auth.users(id) on delete cascade,
  material uuid references public.study_materials(id) on delete cascade,
  action text check (action in ('notes','pdf','slides','download_pdf','download_slides')),
  last_day date not null,
  primary key (learner, material, action)
);
create index material_activity_by_day on public.material_activity(last_day);
alter table public.material_activity enable row level security;
revoke all on public.material_activity from public, anon, authenticated;

create function public.record_material_activity(resource uuid, activity text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  actor uuid := auth.uid();
  today date := (now() at time zone 'UTC')::date;
begin
  if actor is null or exists(select from public.material_editors where user_id=actor) then return; end if;
  if not exists (
    select from public.study_materials where id=resource and published and
      case when activity='notes' then length(btrim(notes))>0
           when activity in ('pdf','download_pdf') then pdf is not null
           when activity in ('slides','download_slides') then slides is not null
           else false end
  ) then return; end if;
  insert into public.material_activity as a values (actor,resource,activity,today)
    on conflict (learner,material,action) do update set last_day=excluded.last_day
      where a.last_day < excluded.last_day;
  if found then
    delete from public.material_activity where last_day < today-29;
  end if;
end;
$$;

create function public.teacher_report(days integer)
returns jsonb language plpgsql stable security definer set search_path = ''
as $$
declare
  report jsonb;
begin
  if not exists(select from public.material_editors where user_id=auth.uid()) then
    raise exception 'Editor access required' using errcode='42501';
  end if;
  if days is null or days not in (7,30) then raise exception 'Invalid reporting period'; end if;
  with usage as (
    select material, learner, action from public.material_activity
      where last_day >= (now() at time zone 'UTC')::date - (days-1)
  ), counts as (
    select material, count(distinct learner) as readers,
      count(*) filter(where action='notes') as notes,
      count(*) filter(where action='pdf') as pdf,
      count(*) filter(where action='slides') as slides,
      count(distinct learner) filter(where action in ('download_pdf','download_slides')) as downloads
    from usage group by material
  )
  select jsonb_build_object(
    'readers',(select count(distinct learner) from usage),
    'downloads',(select count(distinct learner) from usage where action in ('download_pdf','download_slides')),
    'materials',coalesce((select jsonb_object_agg(material,to_jsonb(counts)-'material') from counts),'{}'::jsonb)
  ) into report;
  return report;
end;
$$;

-- Check the whole outline before saving so another editor's order cannot silently be lost.
create function public.save_material_order(course_level text, subject text, ids uuid[], previous integer[])
returns void language plpgsql security invoker set search_path = ''
as $$
declare
  n integer := cardinality(ids);
begin
  if not exists(select from public.material_editors where user_id=auth.uid()) then
    raise exception 'Editor access required' using errcode='42501';
  end if;
  if n is null or n not between 2 and 999 or cardinality(previous) is distinct from n
    or (select count(distinct id) from unnest(ids) id) <> n then
    raise exception 'Invalid chapter list';
  end if;
  lock table public.study_materials in share row exclusive mode;
  if (select count(*) from public.study_materials where level=course_level and topic=subject) <> n
    or (select count(*) from public.study_materials m
          join unnest(ids,previous) as expected(id,chapter) using (id,chapter)
          where m.level=course_level and m.topic=subject) <> n then
    raise exception 'Outline changed' using errcode='40001';
  end if;
  update public.study_materials m set chapter=ordered.pos::integer
    from unnest(ids) with ordinality as ordered(id,pos)
    where m.id=ordered.id and m.level=course_level and m.topic=subject;
end;
$$;

revoke all on function public.record_material_activity(uuid,text), public.teacher_report(integer),
  public.save_material_order(text,text,uuid[],integer[]) from public, anon;
grant execute on function public.record_material_activity(uuid,text), public.teacher_report(integer),
  public.save_material_order(text,text,uuid[],integer[]) to authenticated;
