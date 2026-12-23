alter table public.player_friendships
  add column id uuid not null unique default pg_catalog.gen_random_uuid();

create table public.hiragana_duel_invites (
  id uuid primary key default pg_catalog.gen_random_uuid(),
  friendship_id uuid not null references public.player_friendships(id) on delete cascade,
  sender uuid not null references public.player_ids(user_id) on delete cascade,
  recipient uuid not null references public.player_ids(user_id) on delete cascade,
  expires_at timestamptz not null default (now() + interval '15 minutes'),
  accepted_at timestamptz,
  check (sender <> recipient)
);
create unique index one_pending_hiragana_duel on public.hiragana_duel_invites(friendship_id)
  where accepted_at is null;
create index duel_invites_friendship on public.hiragana_duel_invites(friendship_id);
create index duel_invites_sender on public.hiragana_duel_invites(sender);
create index duel_invites_recipient on public.hiragana_duel_invites(recipient);
alter table public.hiragana_duel_invites enable row level security;
revoke all on public.hiragana_duel_invites from public, anon, authenticated;

create function public.send_hiragana_duel_invite(target_code text)
returns void language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
  target uuid;
  friendship uuid;
begin
  select user_id into target from public.player_ids where short_id = target_code;
  select f.id into friendship from public.player_friendships f
    where f.accepted and ((f.sender = me and f.recipient = target)
       or (f.sender = target and f.recipient = me))
    for update;
  if friendship is null then raise exception 'Accepted friend required'; end if;
  delete from public.hiragana_duel_invites
    where friendship_id = friendship and accepted_at is null and expires_at <= now();
  insert into public.hiragana_duel_invites(friendship_id, sender, recipient)
    values (friendship, me, target) on conflict do nothing;
end;
$$;

create function public.list_hiragana_duel_invites()
returns table (id uuid, player_id text, display_name text, direction text, expires_at timestamptz, accepted boolean)
language sql stable security definer set search_path = ''
as $$
  select i.id, p.short_id, coalesce(nullif(btrim(a.display_name), ''), 'NihonWorld learner'),
    case when i.sender = auth.uid() then 'outgoing' else 'incoming' end,
    i.expires_at, i.accepted_at is not null
  from public.hiragana_duel_invites i
  join public.player_ids p on p.user_id = case when i.sender = auth.uid() then i.recipient else i.sender end
  left join public.account_avatars a on a.user_id = p.user_id
  where auth.uid() in (i.sender, i.recipient)
    and (i.expires_at > now() or i.accepted_at > now() - interval '1 day')
  order by i.expires_at desc, i.id;
$$;

create function public.respond_to_hiragana_duel_invite(invite_id uuid, action text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  case action
    when 'accept' then
      update public.hiragana_duel_invites set accepted_at = now()
        where id = invite_id and recipient = auth.uid() and accepted_at is null and expires_at > now();
    when 'decline' then
      delete from public.hiragana_duel_invites
        where id = invite_id and recipient = auth.uid() and accepted_at is null and expires_at > now();
    when 'cancel' then
      delete from public.hiragana_duel_invites
        where id = invite_id and sender = auth.uid() and accepted_at is null and expires_at > now();
    else raise exception 'Unknown invitation action';
  end case;
  return found;
end;
$$;

revoke all on function public.send_hiragana_duel_invite(text), public.list_hiragana_duel_invites(),
  public.respond_to_hiragana_duel_invite(uuid, text) from public, anon, authenticated;
grant execute on function public.send_hiragana_duel_invite(text), public.list_hiragana_duel_invites(),
  public.respond_to_hiragana_duel_invite(uuid, text) to authenticated;
