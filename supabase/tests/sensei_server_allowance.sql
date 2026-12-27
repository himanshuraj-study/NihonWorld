-- Run after the server allowance migration in an isolated database with two accounts.
begin;
select set_config('request.jwt.claim.sub', (select id::text from auth.users order by id limit 1), true);
select set_config('test.other', (select id::text from auth.users order by id offset 1 limit 1), true);
delete from public.sensei_daily where learner in (auth.uid(), current_setting('test.other')::uuid);

set local role authenticated;
do $$
begin
  if has_function_privilege('authenticated', 'public.reserve_sensei_request(uuid)', 'execute')
    or has_function_privilege('anon', 'public.reserve_sensei_request(uuid)', 'execute') then
    raise exception 'The server reservation must be private';
  end if;
  if public.sensei_allowance(auth.uid(), 'chat') is distinct from 4 then
    raise exception 'Expected the preview to spend one request';
  end if;
end;
$$;

set local role service_role;
do $$
declare
  expected integer;
begin
  for expected in reverse 3..0 loop
    if public.reserve_sensei_request(auth.uid()) is distinct from expected then
      raise exception 'Expected % requests remaining', expected;
    end if;
  end loop;
  if public.reserve_sensei_request(auth.uid()) is distinct from -1 then
    raise exception 'The sixth request was accepted';
  end if;
  if public.reserve_sensei_request(current_setting('test.other')::uuid) is distinct from 4 then
    raise exception 'A different learner did not have a separate allowance';
  end if;
end;
$$;

set local role authenticated;
do $$
begin
  if public.sensei_allowance(auth.uid(), 'status') is distinct from 0
    or public.sensei_allowance(auth.uid(), 'voice') is distinct from -1 then
    raise exception 'The preview did not see the exhausted shared allowance';
  end if;
end;
$$;
rollback;
