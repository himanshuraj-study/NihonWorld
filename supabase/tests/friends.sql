-- Run inside a transaction after the migration. All fixtures are rolled back.
savepoint friends_fixtures;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000021'),
  ('00000000-0000-4000-8000-000000000022'),
  ('00000000-0000-4000-8000-000000000023');
insert into public.player_ids(user_id, short_id) values
  ('00000000-0000-4000-8000-000000000021', '10000021'),
  ('00000000-0000-4000-8000-000000000022', '10000022'),
  ('00000000-0000-4000-8000-000000000023', '10000023');

set local role authenticated;
do $$
declare
  alice text := '00000000-0000-4000-8000-000000000021';
  bob text := '00000000-0000-4000-8000-000000000022';
  carol text := '00000000-0000-4000-8000-000000000023';
begin
  perform set_config('request.jwt.claim.sub', alice, true);
  perform public.change_friendship('10000022', 'send');
  perform public.change_friendship('10000022', 'accept');
  if (select status from public.list_my_friends()) is distinct from 'outgoing' then
    raise exception 'Sender accepted their own request';
  end if;
  perform public.change_friendship('10000022', 'cancel');
  if exists(select from public.list_my_friends()) then raise exception 'Cancel failed'; end if;
  perform public.change_friendship('10000022', 'send');

  perform set_config('request.jwt.claim.sub', carol, true);
  perform public.change_friendship('10000021', 'accept');
  if exists(select from public.list_my_friends()) then raise exception 'Other requests visible'; end if;

  perform set_config('request.jwt.claim.sub', bob, true);
  perform public.change_friendship('10000021', 'send');
  if (select status from public.list_my_friends()) is distinct from 'incoming' then
    raise exception 'Opposite send changed the request';
  end if;
  perform public.change_friendship('10000021', 'decline');
  if exists(select from public.list_my_friends()) then raise exception 'Decline failed'; end if;
  perform public.change_friendship('10000021', 'send');

  perform set_config('request.jwt.claim.sub', alice, true);
  perform public.change_friendship('10000022', 'accept');
  if (select status from public.list_my_friends()) is distinct from 'friend' then
    raise exception 'Accept failed';
  end if;
  perform set_config('request.jwt.claim.sub', bob, true);
  if (select status from public.list_my_friends()) is distinct from 'friend' then
    raise exception 'Friendship missing on sender side';
  end if;
  perform public.change_friendship('10000021', 'remove');
  if exists(select from public.list_my_friends()) then raise exception 'Removal failed'; end if;
end;
$$;
rollback to friends_fixtures;
