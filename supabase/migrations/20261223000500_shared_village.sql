create table public.village_presence (
  player uuid primary key references auth.users(id) on delete cascade,
  marker uuid not null unique default gen_random_uuid(),
  x integer not null check (x between 0 and 15),
  y integer not null check (y between 0 and 9),
  seen timestamptz not null
);
create index village_presence_recent on public.village_presence(seen desc);
alter table public.village_presence enable row level security;
revoke all on public.village_presence from public, anon, authenticated;

create function public.sync_village_presence(tile_x integer, tile_y integer)
returns table (marker uuid, x integer, y integer, display_name text, style text, color text)
language plpgsql security definer set search_path = ''
as $$
declare
  me uuid := auth.uid();
begin
  if me is null then return; end if;
  insert into public.village_presence as p (player, x, y, seen)
    values (me, tile_x, tile_y, clock_timestamp())
    on conflict (player) do update set x = excluded.x, y = excluded.y, seen = excluded.seen;
  return query
    select p.marker, p.x, p.y, left(coalesce(nullif(btrim(a.display_name), ''), 'Learner'), 30),
      a.hairstyle, a.outfit
    from public.village_presence p left join public.account_avatars a on a.user_id = p.player
    where p.player <> me and p.seen > clock_timestamp() - interval '8 seconds'
    order by p.seen desc, p.marker limit 30;
end;
$$;
revoke all on function public.sync_village_presence(integer, integer) from public, anon, authenticated;
grant execute on function public.sync_village_presence(integer, integer) to authenticated;
