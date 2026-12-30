create function public.weekly_duel_standings()
returns table (display_name text, is_me boolean, weekly_xp integer, place integer)
language sql stable security definer set search_path = ''
as $$
  with week as (
    select date_trunc('week', statement_timestamp() at time zone 'UTC')::date as monday
  ), participants as (
    select auth.uid() as player where auth.uid() is not null
    union
    select case when f.sender = auth.uid() then f.recipient else f.sender end
    from public.player_friendships f
    where f.accepted and auth.uid() in (f.sender, f.recipient)
  ), scores as (
    select p.player, coalesce(sum(h.xp), 0)::integer as points
    from participants p cross join week w
    left join public.hiragana_duel_history h on h.player = p.player
      and h.reward_day >= w.monday and h.reward_day < w.monday + 7
      and h.xp = 5 and h.outcome <> 'cancelled'
    group by p.player
  )
  select coalesce(nullif(btrim(a.display_name), ''), 'NihonWorld learner'),
    s.player = auth.uid(), s.points,
    case when s.points > 0 then rank() over (order by s.points desc)::integer end
  from scores s left join public.account_avatars a on a.user_id = s.player
  order by s.points desc, 2 desc, 1, s.player;
$$;

revoke all on function public.weekly_duel_standings() from public, anon, authenticated;
grant execute on function public.weekly_duel_standings() to authenticated;
