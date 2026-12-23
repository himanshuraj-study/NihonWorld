create table public.hiragana_duels (
  invite_id uuid primary key references public.hiragana_duel_invites(id) on delete cascade,
  questions jsonb not null,
  sender_seen timestamptz,
  recipient_seen timestamptz,
  starts_at timestamptz,
  outcome text check (outcome in ('finished', 'cancelled'))
);

create table public.hiragana_duel_answers (
  invite_id uuid references public.hiragana_duels(invite_id) on delete cascade,
  player uuid references public.player_ids(user_id) on delete cascade,
  round integer check (round between 1 and 10),
  choice text not null,
  correct boolean not null,
  elapsed_ms integer not null check (elapsed_ms between 0 and 10000),
  primary key (invite_id, player, round)
);
alter table public.hiragana_duels enable row level security;
alter table public.hiragana_duel_answers enable row level security;
revoke all on public.hiragana_duels, public.hiragana_duel_answers from public, anon, authenticated;

create function public.play_hiragana_duel(match_id uuid, answer_round integer default null, answer_choice text default null)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  invite public.hiragana_duel_invites;
  game public.hiragana_duels;
  me uuid := auth.uid();
  observed_at timestamptz;
  received_at timestamptz := clock_timestamp();
  round_start timestamptz;
  match_end timestamptz;
  current_round integer;
  question jsonb;
  submitted text;
  opponent uuid;
  mine integer;
  theirs integer;
  my_time integer;
  their_time integer;
begin
  select * into invite from public.hiragana_duel_invites i
    where i.id = match_id and i.accepted_at is not null and me in (i.sender, i.recipient)
    for key share;
  if not found then return jsonb_build_object('status', 'unavailable'); end if;
  opponent := case when invite.sender = me then invite.recipient else invite.sender end;

  if not exists (select from public.hiragana_duels where invite_id = match_id) then
    insert into public.hiragana_duels(invite_id, questions)
    select match_id, jsonb_agg(jsonb_build_object(
      'kana', kana, 'reading', reading,
      'options', (select jsonb_agg(option order by random()) from unnest(options) as choices(option))
    ) order by random())
    from (values
      ('あ', 'a', array['a','i','e','o']), ('い', 'i', array['i','u','e','a']),
      ('う', 'u', array['u','a','e','o']), ('え', 'e', array['e','i','a','o']),
      ('お', 'o', array['o','i','u','e']), ('か', 'ka', array['ka','ki','ku','ko']),
      ('き', 'ki', array['ki','ke','ka','ko']), ('く', 'ku', array['ku','ki','ke','ka']),
      ('け', 'ke', array['ke','ki','ku','ko']), ('こ', 'ko', array['ko','ke','ka','ku'])
    ) as deck(kana, reading, options)
    on conflict do nothing;
  end if;
  select * into strict game from public.hiragana_duels where invite_id = match_id for update;
  observed_at := clock_timestamp();

  if game.outcome is null then
    if game.starts_at is not null and least(game.sender_seen, game.recipient_seen) <= observed_at - interval '30 seconds' then
      game.outcome := 'cancelled';
    else
      if me = invite.sender then game.sender_seen := observed_at;
      else game.recipient_seen := observed_at; end if;
      if game.starts_at is null and least(game.sender_seen, game.recipient_seen) > observed_at - interval '5 seconds'
        and game.sender_seen is not null and game.recipient_seen is not null then
        game.starts_at := observed_at + interval '4 seconds';
      end if;
      match_end := game.starts_at + interval '100 seconds';
      if least(game.sender_seen, game.recipient_seen) >= match_end then game.outcome := 'finished'; end if;
    end if;
    update public.hiragana_duels set sender_seen = game.sender_seen, recipient_seen = game.recipient_seen,
      starts_at = game.starts_at, outcome = game.outcome where invite_id = match_id;
  end if;

  if game.outcome = 'cancelled' then return jsonb_build_object('status', 'cancelled'); end if;
  if game.outcome = 'finished' then
    select count(*), coalesce(sum(elapsed_ms), 0) into mine, my_time
      from public.hiragana_duel_answers where invite_id = match_id and player = me and correct;
    select count(*), coalesce(sum(elapsed_ms), 0) into theirs, their_time
      from public.hiragana_duel_answers where invite_id = match_id and player = opponent and correct;
    return jsonb_build_object('status', 'finished', 'mine', mine, 'theirs', theirs, 'myTime', my_time, 'theirTime', their_time,
      'result', case when (mine, -my_time) > (theirs, -their_time) then 'win'
        when (mine, -my_time) < (theirs, -their_time) then 'loss' else 'draw' end);
  end if;
  if game.starts_at is null then return jsonb_build_object('status', 'waiting'); end if;

  if answer_round between 1 and 10 then
    round_start := game.starts_at + (answer_round - 1) * interval '10 seconds';
    question := game.questions -> (answer_round - 1);
    if received_at >= round_start and received_at < round_start + interval '10 seconds'
      and (question -> 'options') ? answer_choice then
      insert into public.hiragana_duel_answers values (
        match_id, me, answer_round, answer_choice, answer_choice = question ->> 'reading',
        floor(extract(epoch from received_at - round_start) * 1000)::integer
      ) on conflict do nothing;
    end if;
  end if;

  if observed_at < game.starts_at then
    return jsonb_build_object('status', 'countdown', 'remainingMs',
      ceil(extract(epoch from game.starts_at - observed_at) * 1000));
  end if;
  if observed_at >= match_end then return jsonb_build_object('status', 'finishing'); end if;
  current_round := floor(extract(epoch from observed_at - game.starts_at) / 10)::integer + 1;
  round_start := game.starts_at + current_round * interval '10 seconds';
  question := game.questions -> (current_round - 1);
  select choice into submitted from public.hiragana_duel_answers
    where invite_id = match_id and player = me and round = current_round;
  return jsonb_build_object('status', 'question', 'round', current_round, 'kana', question -> 'kana',
    'options', question -> 'options', 'selected', submitted,
    'remainingMs', ceil(extract(epoch from round_start - observed_at) * 1000));
end;
$$;

revoke all on function public.play_hiragana_duel(uuid, integer, text) from public, anon, authenticated;
grant execute on function public.play_hiragana_duel(uuid, integer, text) to authenticated;
