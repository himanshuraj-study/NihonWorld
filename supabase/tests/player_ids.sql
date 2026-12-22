-- Run after migrations in a disposable development database with two auth users.
begin;
select set_config('test.first', (select id::text from auth.users order by id limit 1), true);
select set_config('test.second', (select id::text from auth.users order by id offset 1 limit 1), true);

do $$
begin
  if has_function_privilege('anon', 'public.get_my_player_id()', 'EXECUTE') or
     has_function_privilege('anon', 'public.find_player_by_id(uuid)', 'EXECUTE') or
     has_table_privilege('authenticated', 'public.player_ids', 'SELECT') then
    raise exception 'Player directory permissions are too broad';
  end if;
end;
$$;

set local role authenticated;
do $$
declare
  first_user uuid := nullif(current_setting('test.first'), '')::uuid;
  second_user uuid := nullif(current_setting('test.second'), '')::uuid;
  first_id uuid;
  second_id uuid;
begin
  if first_user is null or second_user is null then
    raise exception 'Need two test users';
  end if;
  perform set_config('request.jwt.claim.sub', first_user::text, true);
  first_id := public.get_my_player_id();
  if first_id is null or first_id = first_user or first_id <> public.get_my_player_id() then
    raise exception 'The first Player ID should be stable and separate from auth';
  end if;
  insert into public.account_avatars values (first_user, 'Test learner', 'Bun', 'Sakura')
    on conflict (user_id) do update set display_name = excluded.display_name;

  perform set_config('request.jwt.claim.sub', second_user::text, true);
  second_id := public.get_my_player_id();
  if second_id is null or second_id = first_id then
    raise exception 'Each learner needs a distinct Player ID';
  end if;
  if not exists (select 1 from public.find_player_by_id(first_id) where display_name = 'Test learner') then
    raise exception 'Exact ID lookup did not return the player name';
  end if;
  if exists (select 1 from public.find_player_by_id(first_user)) then
    raise exception 'Lookup should never match an auth user ID';
  end if;
end;
$$;
rollback;
