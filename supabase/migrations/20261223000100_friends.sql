create table public.player_friendships (
  sender uuid not null references public.player_ids(user_id) on delete cascade,
  recipient uuid not null references public.player_ids(user_id) on delete cascade,
  accepted boolean not null default false,
  check (sender <> recipient)
);
create unique index player_friendship_pair on public.player_friendships
  (least(sender, recipient), greatest(sender, recipient));
create index player_friendships_sender on public.player_friendships(sender);
create index player_friendships_recipient on public.player_friendships(recipient);
alter table public.player_friendships enable row level security;
revoke all on public.player_friendships from public, anon, authenticated;

create function public.list_my_friends()
returns table (player_id text, display_name text, status text)
language sql stable security definer set search_path = ''
as $$
  select ids.short_id, coalesce(nullif(btrim(avatar.display_name), ''), 'NihonWorld learner'),
    case when f.accepted then 'friend'
      when f.recipient = auth.uid() then 'incoming' else 'outgoing' end
  from public.player_friendships f
  join public.player_ids ids
    on ids.user_id = case when f.sender = auth.uid() then f.recipient else f.sender end
  left join public.account_avatars avatar on avatar.user_id = ids.user_id
  where auth.uid() in (f.sender, f.recipient)
  order by 2, 1;
$$;

create function public.change_friendship(target_code text, action text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target uuid;
begin
  select user_id into target from public.player_ids where short_id = target_code;
  if me is null or target is null or target = me then
    raise exception 'Player unavailable';
  end if;
  case action
    when 'send' then
      perform public.get_my_short_player_id();
      insert into public.player_friendships(sender, recipient) values (me, target)
        on conflict do nothing;
    when 'accept' then
      update public.player_friendships set accepted = true
        where sender = target and recipient = me and not accepted;
    when 'decline' then
      delete from public.player_friendships where sender = target and recipient = me and not accepted;
    when 'cancel' then
      delete from public.player_friendships where sender = me and recipient = target and not accepted;
    when 'remove' then
      delete from public.player_friendships where accepted
        and ((sender = me and recipient = target) or (sender = target and recipient = me));
    else raise exception 'Unknown friendship action';
  end case;
end;
$$;

revoke all on function public.list_my_friends(), public.change_friendship(text, text)
  from public, anon, authenticated;
grant execute on function public.list_my_friends(), public.change_friendship(text, text) to authenticated;
