create table public.mock_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  attempt_id uuid not null,
  saved_at timestamptz not null default now(),
  level text not null check (level in ('N5','N4')),
  vocabulary smallint not null check (vocabulary between 0 and 10),
  grammar smallint not null check (grammar between 0 and 8),
  reading smallint not null check (reading between 0 and 6),
  listening smallint not null check (listening between 0 and 6),
  primary key (user_id, attempt_id)
);
create index mock_results_recent on public.mock_results(user_id, level, saved_at desc);
alter table public.mock_results enable row level security;
revoke all on public.mock_results from public, anon, authenticated;
grant select, insert(user_id, attempt_id, level, vocabulary, grammar, reading, listening)
  on public.mock_results to authenticated;
create policy read_own_results on public.mock_results for select to authenticated
  using (user_id = (select auth.uid()));
create policy add_own_results on public.mock_results for insert to authenticated
  with check (user_id = (select auth.uid()));
