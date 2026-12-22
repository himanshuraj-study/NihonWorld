-- Run after migrations in a development database with two test accounts.
begin;
select set_config('test.first', (select id::text from auth.users order by id limit 1), true);
select set_config('test.second', (select id::text from auth.users order by id offset 1 limit 1), true);

set local role authenticated;
do $$
declare
  first_user uuid := nullif(current_setting('test.first'), '')::uuid;
  second_user uuid := nullif(current_setting('test.second'), '')::uuid;
  first_legacy_id uuid;
  first_short_id text;
  second_short_id text;
begin
  if first_user is null or second_user is null then raise exception 'Need two test users'; end if;
  if has_function_privilege('anon', 'public.get_my_short_player_id()', 'EXECUTE')
     or has_function_privilege('anon', 'public.find_player_by_code(text)', 'EXECUTE')
     or has_function_privilege('authenticated', 'public.ensure_short_player_id(uuid)', 'EXECUTE') then
    raise exception 'Player ID permissions are too broad';
  end if;

  perform set_config('request.jwt.claim.sub', first_user::text, true);
  first_legacy_id := public.get_my_player_id();
  first_short_id := public.get_my_short_player_id();
  if first_short_id is null or first_short_id !~ '^[1-9][0-9]{7}$'
     or first_short_id is distinct from public.get_my_short_player_id() then
    raise exception 'Player ID should be eight digits and stable';
  end if;

  perform set_config('request.jwt.claim.sub', second_user::text, true);
  second_short_id := public.get_my_short_player_id();
  if second_short_id is null or second_short_id = first_short_id then
    raise exception 'Player IDs must be unique';
  end if;
  if not exists (select 1 from public.find_player_by_code(first_short_id) where player_id = first_short_id)
     or not exists (select 1 from public.find_player_by_code(first_legacy_id::text) where player_id = first_short_id)
     or exists (select 1 from public.find_player_by_code(left(first_short_id, 7))) then
    raise exception 'New and legacy exact lookup must resolve to the same Player ID';
  end if;
end;
$$;
select true as short_ids_and_legacy_lookup_verified;
rollback;
