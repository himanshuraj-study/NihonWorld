alter table public.player_ids
  add column short_id text unique check (short_id ~ '^[1-9][0-9]{7}$');

create function public.ensure_short_player_id(target_player_id uuid)
returns text
language plpgsql
set search_path = ''
as $$
declare
  assigned_id text;
begin
  select ids.short_id into strict assigned_id
    from public.player_ids as ids where ids.player_id = target_player_id;
  if assigned_id is not null then return assigned_id; end if;

  -- Concurrent requests for the same player must reuse the first assignment.
  select ids.short_id into strict assigned_id
    from public.player_ids as ids where ids.player_id = target_player_id for update;
  if assigned_id is not null then return assigned_id; end if;

  for attempt in 1..32 loop
    begin
      update public.player_ids as ids
        set short_id = (10000000 + floor(random() * 90000000)::integer)::text
        where ids.player_id = target_player_id
        returning ids.short_id into strict assigned_id;
      return assigned_id;
    exception when unique_violation then
      -- Another player already has this number. Try another one.
      null;
    end;
  end loop;
  raise exception 'Could not assign a Player ID';
end;
$$;

create function public.get_my_short_player_id()
returns text
language sql
security definer
set search_path = ''
as $$
  select public.ensure_short_player_id(public.get_my_player_id());
$$;

create function public.find_player_by_code(target_id text)
returns table (player_id text, display_name text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  matched public.player_ids;
begin
  if auth.uid() is null then return; end if;

  if target_id ~ '^[1-9][0-9]{7}$' then
    select ids.* into matched from public.player_ids as ids where ids.short_id = target_id;
  elsif target_id ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
    select ids.* into matched from public.player_ids as ids where ids.player_id = target_id::uuid;
  else
    return;
  end if;

  if matched.player_id is null then return; end if;
  return query
    select coalesce(matched.short_id, public.ensure_short_player_id(matched.player_id)),
      coalesce(nullif(btrim(avatar.display_name), ''), 'NihonWorld learner')
    from (select matched.user_id as user_id) as learner
    left join public.account_avatars as avatar on avatar.user_id = learner.user_id;
end;
$$;

revoke all on function public.ensure_short_player_id(uuid), public.get_my_short_player_id(), public.find_player_by_code(text)
  from public, anon, authenticated;
grant execute on function public.get_my_short_player_id(), public.find_player_by_code(text) to authenticated;

-- Give existing IDs a short alias without replacing their UUIDs.
do $$
begin
  perform public.ensure_short_player_id(ids.player_id)
    from public.player_ids as ids where ids.short_id is null;
end;
$$;
