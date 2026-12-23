-- Run after the migration inside a transaction.
savepoint duel_play_fixtures;
insert into auth.users(id) values
  ('00000000-0000-4000-8000-000000000041'),
  ('00000000-0000-4000-8000-000000000042'),
  ('00000000-0000-4000-8000-000000000043');
insert into public.player_ids(user_id, short_id) values
  ('00000000-0000-4000-8000-000000000041','10000041'),
  ('00000000-0000-4000-8000-000000000042','10000042'),
  ('00000000-0000-4000-8000-000000000043','10000043');
insert into public.player_friendships(sender,recipient,accepted) values
  ('00000000-0000-4000-8000-000000000041','00000000-0000-4000-8000-000000000042',true);
insert into public.hiragana_duel_invites(id,friendship_id,sender,recipient,accepted_at)
  select '00000000-0000-4000-8000-000000000044',id,sender,recipient,now()
  from public.player_friendships where sender = '00000000-0000-4000-8000-000000000041';

do $$
declare
  alice text := '00000000-0000-4000-8000-000000000041';
  bob text := '00000000-0000-4000-8000-000000000042';
  carol text := '00000000-0000-4000-8000-000000000043';
  duel uuid := '00000000-0000-4000-8000-000000000044';
  first_question jsonb;
  response jsonb;
begin
  perform set_config('request.jwt.claim.sub', carol, true);
  if public.play_hiragana_duel(duel)->>'status' <> 'unavailable' then raise exception 'Duel exposed'; end if;
  perform set_config('request.jwt.claim.sub', alice, true);
  if public.play_hiragana_duel(duel)->>'status' <> 'waiting' then raise exception 'Started alone'; end if;
  perform set_config('request.jwt.claim.sub', bob, true);
  if public.play_hiragana_duel(duel)->>'status' <> 'countdown' then raise exception 'Failed to start'; end if;
  select questions -> 0 into first_question from public.hiragana_duels where invite_id = duel;
  perform public.play_hiragana_duel(duel, 1, first_question->>'reading');
  if exists(select from public.hiragana_duel_answers where invite_id = duel) then raise exception 'Accepted early answer'; end if;

  update public.hiragana_duels set starts_at = clock_timestamp() - interval '1 second' where invite_id = duel;
  response := public.play_hiragana_duel(duel, 1, first_question->>'reading');
  if response->>'kana' <> first_question->>'kana' or response ? 'reading' or response->>'round' <> '1' then
    raise exception 'Wrong question payload';
  end if;
  perform public.play_hiragana_duel(duel, 1, first_question->>'reading');
  update public.hiragana_duels set starts_at = clock_timestamp() - interval '99 seconds' where invite_id = duel;
  perform set_config('request.jwt.claim.sub', alice, true);
  response := public.play_hiragana_duel(duel, 1, first_question->>'reading');
  if response->>'round' <> '10' or (select count(*) from public.hiragana_duel_answers where invite_id = duel) <> 1 then
    raise exception 'Accepted duplicate or late answer';
  end if;
  update public.hiragana_duels set starts_at = clock_timestamp() - interval '101 seconds',
    recipient_seen = clock_timestamp() - interval '2 seconds' where invite_id = duel;
  if public.play_hiragana_duel(duel)->>'status' <> 'finishing' then raise exception 'Finished without both players'; end if;
  perform set_config('request.jwt.claim.sub', bob, true);
  response := public.play_hiragana_duel(duel);
  if response->>'mine' <> '1' or response->>'theirs' <> '0' or response->>'result' <> 'win' then
    raise exception 'Incorrect result for Bob';
  end if;
  perform set_config('request.jwt.claim.sub', alice, true);
  response := public.play_hiragana_duel(duel);
  if response->>'mine' <> '0' or response->>'theirs' <> '1' or response->>'result' <> 'loss' then
    raise exception 'Incorrect result for Alice';
  end if;
  update public.hiragana_duels set outcome = null, recipient_seen = clock_timestamp() - interval '31 seconds'
    where invite_id = duel;
  if public.play_hiragana_duel(duel)->>'status' <> 'cancelled' then raise exception 'Reconnect limit ignored'; end if;
end;
$$;
rollback to duel_play_fixtures;
