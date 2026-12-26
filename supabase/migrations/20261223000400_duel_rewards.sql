create table public.hiragana_duel_history (
  player uuid references auth.users(id) on delete cascade,
  match_id uuid,
  played_at timestamptz not null,
  reward_day date not null,
  opponent_name text not null,
  outcome text not null check (outcome in ('win', 'loss', 'draw', 'cancelled')),
  score integer check (score between 0 and 10),
  opponent_score integer check (opponent_score between 0 and 10),
  xp integer not null check (xp in (0, 5)),
  primary key (player, match_id)
);
create index duel_history_order on public.hiragana_duel_history(player, played_at desc, match_id);
create index duel_rewards_daily on public.hiragana_duel_history(player, reward_day) where xp = 5;
alter table public.hiragana_duel_history enable row level security;
revoke all on public.hiragana_duel_history from public, anon, authenticated;

create function public.record_hiragana_duel()
returns trigger language plpgsql security definer set search_path = ''
as $$
declare
  invite public.hiragana_duel_invites;
  played timestamptz := case when new.outcome = 'finished' then new.starts_at + interval '100 seconds'
    else clock_timestamp() end;
  day_utc date := (played at time zone 'UTC')::date;
  participant uuid;
  opponent uuid;
  display text;
  mine integer;
  theirs integer;
  my_time integer;
  their_time integer;
  result text;
  reward integer;
begin
  select * into strict invite from public.hiragana_duel_invites where id = new.invite_id;
  -- Lock both players in a consistent order so simultaneous matches share one daily cap.
  for participant in select unnest(array[invite.sender, invite.recipient]) order by 1 loop
    perform pg_advisory_xact_lock(hashtextextended('hiragana-duel:' || participant::text, 0));
    opponent := case when participant = invite.sender then invite.recipient else invite.sender end;
    select coalesce(nullif(btrim(display_name), ''), 'NihonWorld learner')
      into display from public.account_avatars where user_id = opponent;
    mine := null;
    theirs := null;
    result := 'cancelled';
    reward := 0;
    if new.outcome = 'finished' then
      select count(*), coalesce(sum(elapsed_ms), 0) into mine, my_time
        from public.hiragana_duel_answers where invite_id = new.invite_id and player = participant and correct;
      select count(*), coalesce(sum(elapsed_ms), 0) into theirs, their_time
        from public.hiragana_duel_answers where invite_id = new.invite_id and player = opponent and correct;
      result := case when (mine, -my_time) > (theirs, -their_time) then 'win'
        when (mine, -my_time) < (theirs, -their_time) then 'loss' else 'draw' end;
      if mine > 0 and (select count(*) from public.hiragana_duel_history
          where player = participant and reward_day = day_utc and xp = 5) < 3 then
        reward := 5;
      end if;
    end if;
    insert into public.hiragana_duel_history values (
      participant, new.invite_id, played, day_utc, coalesce(display, 'NihonWorld learner'), result, mine, theirs, reward
    ) on conflict do nothing;
  end loop;
  return new;
end;
$$;
revoke all on function public.record_hiragana_duel() from public, anon, authenticated;
create trigger record_hiragana_duel_outcome after update of outcome on public.hiragana_duels
  for each row when (old.outcome is null and new.outcome is not null) execute function public.record_hiragana_duel();

create function public.my_hiragana_duel_rewards()
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object('xp', coalesce(sum(xp), 0), 'firstDuel', coalesce(bool_or(outcome <> 'cancelled'), false))
    from public.hiragana_duel_history where player = auth.uid();
$$;

create function public.my_hiragana_duel_history("offset" integer default 0)
returns table (match_id uuid, played_at timestamptz, opponent_name text, outcome text,
  score integer, opponent_score integer, xp integer)
language sql stable security definer set search_path = ''
as $$
  select h.match_id, h.played_at, h.opponent_name, h.outcome, h.score, h.opponent_score, h.xp
    from public.hiragana_duel_history h where h.player = auth.uid()
    order by h.played_at desc, h.match_id offset greatest($1, 0) limit 21;
$$;

revoke all on function public.my_hiragana_duel_rewards(), public.my_hiragana_duel_history(integer)
  from public, anon, authenticated;
grant execute on function public.my_hiragana_duel_rewards(), public.my_hiragana_duel_history(integer) to authenticated;
