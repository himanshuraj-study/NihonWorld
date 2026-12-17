-- Run in an isolated development database with two existing auth accounts.
begin;
select set_config('request.jwt.claim.sub', (select id::text from auth.users order by id limit 1), true);
select set_config('test.other', (select id::text from auth.users order by id offset 1 limit 1), true);
delete from public.sensei_daily where learner = auth.uid();
set local role authenticated;
do $$
declare
  other_id uuid := current_setting('test.other')::uuid;
  action text;
  expected integer := 5;
begin
  if other_id is null or auth.uid() is null then raise exception 'Need two users'; end if;
  begin
    perform public.sensei_allowance(other_id, 'quiz');
    raise exception 'Wrong account allowed';
  exception when raise_exception then
    if sqlerrm <> 'Account mismatch' then raise; end if;
  end;
  foreach action in array array['status','chat','voice','quiz','chat','quiz','voice'] loop
    if public.sensei_allowance(auth.uid(), action) is distinct from expected then
      raise exception 'Unexpected allowance for %', action;
    end if;
    expected := expected - 1;
  end loop;
  if public.sensei_allowance(auth.uid(), 'status') is distinct from 0 then
    raise exception 'Expected exhausted allowance';
  end if;
end;
$$;
rollback;
