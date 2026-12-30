create table public.grammar_reviews (
  user_id uuid references auth.users(id) on delete cascade,
  lesson text check (lesson in ('topic','question','possession','object','place','time')),
  slot smallint check (slot between 0 and 3),
  stage smallint not null check (stage between 0 and 5),
  due integer not null check (due >= 0),
  primary key (user_id,lesson,slot)
);
alter table public.grammar_reviews enable row level security;
revoke all on public.grammar_reviews from public, anon, authenticated;
grant select, insert, update on public.grammar_reviews to authenticated;
create policy own_grammar_reviews on public.grammar_reviews for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
