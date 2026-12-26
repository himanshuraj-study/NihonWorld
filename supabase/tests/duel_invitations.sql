-- Run inside a transaction after the migration.
savepoint duel_fixtures;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000031'),
  ('00000000-0000-4000-8000-000000000032'),
  ('00000000-0000-4000-8000-000000000033');
insert into public.player_ids(user_id, short_id) values
  ('00000000-0000-4000-8000-000000000031', '10000031'),
  ('00000000-0000-4000-8000-000000000032', '10000032'),
  ('00000000-0000-4000-8000-000000000033', '10000033');
insert into public.player_friendships(sender, recipient, accepted) values
  ('00000000-0000-4000-8000-000000000031','00000000-0000-4000-8000-000000000032',true);
insert into public.hiragana_duel_invites(friendship_id, sender, recipient, expires_at)
  select id, sender, recipient, now() - interval '1 minute' from public.player_friendships
  where sender = '00000000-0000-4000-8000-000000000031';

set local role authenticated;
do $$
declare
  alice text := '00000000-0000-4000-8000-000000000031';
  bob text := '00000000-0000-4000-8000-000000000032';
  carol text := '00000000-0000-4000-8000-000000000033';
  invitation uuid;
begin
  perform set_config('request.jwt.claim.sub', alice, true);
  if exists(select from public.list_hiragana_duel_invites()) then raise exception 'Expired invite visible'; end if;
  begin
    perform public.send_hiragana_duel_invite('10000033');
    raise exception 'Non-friend invitation allowed';
  exception when raise_exception then
    if sqlerrm <> 'Accepted friend required' then raise; end if;
  end;
  perform public.send_hiragana_duel_invite('10000032');
  select id into strict invitation from public.list_hiragana_duel_invites();
  if public.respond_to_hiragana_duel_invite(invitation,'accept') then raise exception 'Sender accepted'; end if;
  perform set_config('request.jwt.claim.sub', carol, true);
  if exists(select from public.list_hiragana_duel_invites()) or
    public.respond_to_hiragana_duel_invite(invitation,'accept') then raise exception 'Invite exposed'; end if;
  perform set_config('request.jwt.claim.sub', bob, true);
  perform public.send_hiragana_duel_invite('10000031');
  if (select id from public.list_hiragana_duel_invites()) is distinct from invitation then
    raise exception 'Crossed send duplicated or replaced invite';
  end if;
  if not public.respond_to_hiragana_duel_invite(invitation,'accept') then raise exception 'Accept failed'; end if;
  perform set_config('request.jwt.claim.sub', alice, true);
  if not (select accepted from public.list_hiragana_duel_invites() where id = invitation) then
    raise exception 'Acceptance missing for sender';
  end if;
  perform public.send_hiragana_duel_invite('10000032');
  select id into strict invitation from public.list_hiragana_duel_invites() where not accepted;
  if not public.respond_to_hiragana_duel_invite(invitation,'cancel') then raise exception 'Cancel failed'; end if;
  perform public.send_hiragana_duel_invite('10000032');
  select id into strict invitation from public.list_hiragana_duel_invites() where not accepted;
  perform set_config('request.jwt.claim.sub', bob, true);
  if not public.respond_to_hiragana_duel_invite(invitation,'decline') then raise exception 'Decline failed'; end if;
  perform public.change_friendship('10000031','remove');
  if exists(select from public.list_hiragana_duel_invites()) then raise exception 'Stale invites'; end if;
end;
$$;
rollback to duel_fixtures;
