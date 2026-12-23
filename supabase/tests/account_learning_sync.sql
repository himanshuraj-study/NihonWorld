-- Run after migrations in a disposable development database with two auth users.
begin;
select set_config('request.jwt.claim.sub', (select id::text from auth.users order by id limit 1), true);
select set_config('test.other', (select id::text from auth.users order by id offset 1 limit 1), true);
set local role authenticated;

do $$
declare
  learner uuid := auth.uid();
  other uuid := nullif(current_setting('test.other'), '')::uuid;
  session_id uuid := gen_random_uuid();
  practice_answers jsonb := '[{"lessonId":"hiragana-vowels","kana":"あ","expected":"a","submitted":"a"}]';
begin
  if learner is null or other is null then
    raise exception 'Need two users';
  end if;

  perform public.save_account_assessment(learner,
    '{"lesson_id":"hiragana-vowels","answers":["u","a","o","i","e"]}', 20800);
  if not exists (select 1 from public.account_activity_days where source = 'lesson' and activity_day = 20800) then
    raise exception 'Assessment did not record activity';
  end if;
  insert into public.account_practice_sessions values
    (learner, session_id, 1797120000000, 20800, 'mixed', practice_answers);
  insert into public.account_practice_sessions values
    (learner, session_id, 1797120000000, 20800, 'mixed', practice_answers)
    on conflict do nothing;
  if (select count(*) from public.account_practice_sessions where id = session_id) <> 1 then
    raise exception 'Duplicate practice session';
  end if;
  insert into public.account_avatars values (learner, 'Sync Test', 'Bun', 'Jade')
    on conflict (user_id) do update set display_name = excluded.display_name,
      hairstyle = excluded.hairstyle, outfit = excluded.outfit;

  perform set_config('request.jwt.claim.sub', other::text, true);
  if exists (select 1 from public.account_practice_sessions where user_id = learner) or
    exists (select 1 from public.account_activity_days where user_id = learner) or
    exists (select 1 from public.account_avatars where user_id = learner) then
    raise exception 'Account data visible to another learner';
  end if;
  begin
    insert into public.account_practice_sessions values
      (learner, gen_random_uuid(), 1797120000000, 20800, 'mixed', practice_answers);
    raise exception 'Another learner could write a practice session';
  exception when insufficient_privilege then null;
  end;
  begin
    insert into public.account_activity_days values (learner, 'trail', 20801);
    raise exception 'Another learner could write an activity day';
  exception when insufficient_privilege then null;
  end;
  update public.account_avatars set outfit = 'Iris' where user_id = learner;
  if found then raise exception 'Another learner could update the avatar'; end if;
  begin
    perform public.save_account_assessment(learner,
      '{"lesson_id":"hiragana-vowels","answers":["u","a","o","i","e"]}', 20801);
    raise exception 'Another learner could save an assessment';
  exception when insufficient_privilege then null;
  end;
  perform set_config('request.jwt.claim.sub', learner::text, true);
  if not exists (select 1 from public.account_avatars where user_id = learner and outfit = 'Jade') or
    not exists (select 1 from public.account_practice_sessions where user_id = learner and id = session_id) then
    raise exception 'Saved practice or avatar missing after switching back';
  end if;
end;
$$;
rollback;
