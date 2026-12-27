-- Run in a disposable database with a test account and all migrations applied.
begin;
select set_config('request.jwt.claim.sub', (select id::text from auth.users order by id limit 1), true);
delete from public.hiragana_progress where user_id = auth.uid();
delete from public.katakana_progress where player = auth.uid();
set local role authenticated;

do $$
declare
  scores jsonb;
begin
  if auth.uid() is null then raise exception 'A test account is required'; end if;
  begin
    perform public.save_hiragana_progress(auth.uid(), '{"lesson_id":"hiragana-g-row","answers":["ga","gi","gu","ge","go"]}');
    raise exception 'Locked row was accepted';
  exception when raise_exception then
    if sqlerrm <> 'This assessment cannot be saved' then raise; end if;
  end;

  perform public.save_hiragana_progress(auth.uid(), '{"import_scores":{
    "hiragana-vowels":100,"hiragana-k-row":100,"hiragana-s-row":100,"hiragana-t-row":100,
    "hiragana-n-row":100,"hiragana-h-row":100,"hiragana-m-row":100,"hiragana-y-row":100,
    "hiragana-r-row":100,"hiragana-final-kana":100}}');
  perform public.save_hiragana_progress(auth.uid(), '{"lesson_id":"hiragana-g-row","answers":["ga","gi","gu","ge","ko"]}');
  perform public.save_hiragana_progress(auth.uid(), '{"lesson_id":"hiragana-g-row","answers":["ka","ki","ku","ke","ko"]}');
  if (select best_score from public.hiragana_progress where user_id = auth.uid() and lesson_id = 'hiragana-g-row')
    is distinct from 80 then
    raise exception 'Hiragana best score was not preserved';
  end if;

  scores := public.save_katakana_progress('hiragana-p-row', array['pa','pi']);
  if scores ? 'hiragana-p-row' or not exists (
    select from public.katakana_progress where player = auth.uid() and row_id = 'hiragana-p-row'
      and answers = array['pa','pi']
  ) then raise exception 'Katakana checkpoint was not saved correctly'; end if;
  perform public.save_katakana_progress('hiragana-p-row', array['pa','pi','pu','pe','po']);
  scores := public.save_katakana_progress('hiragana-p-row', array['ha','hi','fu','he','ho']);
  if (scores ->> 'hiragana-p-row')::integer is distinct from 100 then
    raise exception 'Katakana best score was not preserved';
  end if;
end;
$$;
rollback;
