create table public.study_library (
  user_id uuid references auth.users(id) on delete cascade,
  chapter text check (chapter in ('hello','belongings','morning','cafe','library')),
  bookmarked boolean not null default false,
  best smallint not null default -1 check (best between -1 and 5),
  primary key(user_id,chapter)
);
alter table public.study_library enable row level security;
revoke all on public.study_library from public, anon, authenticated;
grant select on public.study_library to authenticated;
create policy read_own_study on public.study_library for select to authenticated
  using (user_id = (select auth.uid()));

create function public.save_study_item(owner uuid, chapter_id text, bookmark boolean, responses text)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  solution text := case chapter_id when 'hello' then '10210' when 'belongings' then '20121'
    when 'morning' then '12012' when 'cafe' then '01201' when 'library' then '20120' end;
  score integer := -1;
  result jsonb;
begin
  if owner is null or owner is distinct from auth.uid() then raise exception 'Account mismatch'; end if;
  if solution is null or (bookmark is null) = (responses is null)
    or (responses is not null and responses !~ '^[012]{5}$') then
    raise exception 'Invalid study item';
  end if;
  if responses is not null then
    select count(*) into score from generate_series(1,5) as t(i)
      where substr(responses,i,1) = substr(solution,i,1);
  end if;
  insert into public.study_library as old(user_id,chapter,bookmarked,best)
    values(owner,chapter_id,coalesce(bookmark,false),score)
    on conflict(user_id,chapter) do update set
      bookmarked = coalesce(bookmark,old.bookmarked), best = greatest(old.best,excluded.best)
    returning jsonb_build_object('chapter',chapter,'bookmarked',bookmarked,'best',best) into result;
  return result;
end;
$$;
revoke all on function public.save_study_item(uuid,text,boolean,text) from public, anon;
grant execute on function public.save_study_item(uuid,text,boolean,text) to authenticated;
