-- Run inside a transaction. Roll back all fixtures.
savepoint village_fixtures;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000011'), ('00000000-0000-4000-8000-000000000012');
insert into public.hiragana_progress(user_id,lesson_id,best_score) values
  ('00000000-0000-4000-8000-000000000011','hiragana-vowels',70),
  ('00000000-0000-4000-8000-000000000011','hiragana-k-row',100);
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
do $$
declare
  player uuid := auth.uid();
  board text := 'village-noticeboard';
  words text[] := array['あ','え','う'];
begin
  perform public.save_village_words(player,board,words[1:2],20000);
  perform public.save_village_words(player,board,words[1:1],20000);
  if (select restored from public.village_memory where quest_id=board) is distinct from 2 then
    raise exception 'Checkpoint regression';
  end if;
  if not public.save_village_words(player,board,words,20000) then raise exception 'Missing reward'; end if;
  if public.save_village_words(player,board,words,20001) then raise exception 'Duplicate XP'; end if;
  if (select count(*) from public.account_activity_days where source='noticeboard') <> 2 then
    raise exception 'Missing replay day';
  end if;
  insert into public.account_activity_days(user_id,source,activity_day) values (player,'trail',-1);
  if public.save_village_words(player,'village-trail-cards',array['く','こ','き'],20000) then
    raise exception 'Imported reward duplicated';
  end if;
  perform set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000012',true);
  if exists(select from public.village_memory) then raise exception 'Other player visible'; end if;
  begin
    perform public.save_village_words(player,board,words,20000);
    raise exception 'Other player writable';
  exception when raise_exception then
    if sqlerrm <> 'Wrong player' then raise; end if;
  end;
  begin
    perform public.save_village_words(auth.uid(),board,words,20000);
    raise exception 'Locked quest accepted';
  exception when raise_exception then
    if sqlerrm <> 'Lesson required' then raise; end if;
  end;
end;
$$;
rollback to village_fixtures;
