create table public.player_ids (
  user_id uuid primary key references auth.users (id) on delete cascade,
  player_id uuid not null unique default pg_catalog.gen_random_uuid()
);

alter table public.player_ids enable row level security;
revoke all on table public.player_ids from public, anon, authenticated;

create function public.get_my_player_id()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  learner uuid := auth.uid();
  assigned_id uuid;
begin
  if learner is null then
    raise insufficient_privilege using message = 'Sign in to get a Player ID';
  end if;

  select ids.player_id into assigned_id from public.player_ids as ids where ids.user_id = learner;
  if assigned_id is not null then
    return assigned_id;
  end if;

  insert into public.player_ids (user_id) values (learner)
    on conflict (user_id) do nothing;

  select ids.player_id into strict assigned_id from public.player_ids as ids where ids.user_id = learner;
  return assigned_id;
end;
$$;

create function public.find_player_by_id(target_id uuid)
returns table (player_id uuid, display_name text)
language sql
stable
security definer
set search_path = ''
as $$
  select ids.player_id, coalesce(nullif(btrim(avatar.display_name), ''), 'NihonWorld learner')
  from public.player_ids as ids
  left join public.account_avatars as avatar on avatar.user_id = ids.user_id
  where auth.uid() is not null and ids.player_id = target_id;
$$;

revoke all on function public.get_my_player_id(), public.find_player_by_id(uuid) from public, anon, authenticated;
grant execute on function public.get_my_player_id(), public.find_player_by_id(uuid) to authenticated;
