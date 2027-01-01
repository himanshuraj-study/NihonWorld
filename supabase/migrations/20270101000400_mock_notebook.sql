create table public.mock_notebook (
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson text not null check (lesson in ('N5-short','N4-short','N5-full','N4-full')),
  slot smallint not null check (slot >= 0 and slot < case lesson when 'N5-full' then 78 when 'N4-full' then 94 else 30 end),
  choice smallint not null check (choice between 0 and 3),
  stage smallint not null check (stage between 0 and 5),
  due integer not null check (due between 0 and 1000000),
  primary key (user_id,lesson,slot)
);
alter table public.mock_notebook enable row level security;
revoke all on public.mock_notebook from public, anon, authenticated;
grant select,insert,update on public.mock_notebook to authenticated;
create policy private_notebook on public.mock_notebook for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
