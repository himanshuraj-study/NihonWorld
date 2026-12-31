-- Provision editors separately using confirmed account IDs. No client can grant access.
create table public.material_editors (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.material_editors enable row level security;
revoke all on public.material_editors from public, anon, authenticated;
grant select on public.material_editors to authenticated;
create policy own_editor_status on public.material_editors for select to authenticated
  using (user_id = (select auth.uid()));

create table public.study_materials (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('N5','N4','N3','N2','N1')),
  topic text not null check (topic in ('Kanji','Grammar','Kana','Vocabulary','Reading','Listening','Conversation','Revision')),
  chapter integer not null check (chapter between 1 and 999),
  title text not null check (length(btrim(title)) between 1 and 140),
  summary text not null default '' check (length(summary) <= 500),
  notes text not null default '' check (length(notes) <= 100000),
  pdf text check (pdf ~ '^([a-f0-9-]{36}|n5-0[1-5])[.]pdf$'),
  slides text check (slides ~ '^([a-f0-9-]{36}|n5-0[1-5])[.]pptx?$'),
  published boolean not null default false,
  check (length(btrim(notes)) > 0 or pdf is not null or slides is not null)
);
alter table public.study_materials enable row level security;
revoke all on public.study_materials from public, anon, authenticated;
grant select on public.study_materials to anon, authenticated;
grant insert, update on public.study_materials to authenticated;
create policy published_materials on public.study_materials for select to anon, authenticated
  using (published);
create policy edit_materials on public.study_materials for all to authenticated
  using (exists (select from public.material_editors where user_id = (select auth.uid())))
  with check (exists (select from public.material_editors where user_id = (select auth.uid())));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('study-materials','study-materials',false,20971520,
  array['application/pdf','application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation']);

create policy read_published_attachments on storage.objects for select to anon, authenticated
  using (bucket_id='study-materials' and exists (
    select from public.study_materials m where m.published and storage.objects.name in (m.pdf,m.slides)
  ));
create policy manage_material_attachments on storage.objects for all to authenticated
  using (bucket_id='study-materials' and exists (select from public.material_editors where user_id = (select auth.uid())))
  with check (bucket_id='study-materials' and name ~ '^[a-f0-9-]{36}[.](pdf|pptx?)$'
    and exists (select from public.material_editors where user_id = (select auth.uid())));

-- Initial sample chapters. Later edits belong to the library editor.
insert into public.study_materials (id,level,topic,chapter,title,summary,notes,pdf,slides,published) values
($note$50000000-0000-4000-8000-000000000001$note$, $note$N5$note$, $note$Kanji$note$, 1, $note$Reading prices in yen$note$, $note$Read price tags, pronounce hundreds correctly and check the total at a café.$note$, $note$# Building numbers around ten
Read 一, 二 and 三 as いち, に and さん. The number of horizontal strokes matches the value. 四 has an outer frame, 五 has a crossing middle and 十 looks like a cross. Practise the rest in a single count.
一、二、三、四、五 | いち、に、さん、よん、ご | One, two, three, four, five
六、七、八、九、十 | ろく、なな、はち、きゅう、じゅう | Six, seven, eight, nine, ten
十六と六十 | じゅうろく と ろくじゅう | Sixteen and sixty
A digit before 十 tells you how many tens to take. A digit after 十 adds ones. In 二十四, take two tens and add four. For 14, write 十四. One ten needs no leading 一.
> Cover the readings. Write 27 and 72 next to each other. Move your finger to 十 and read the number on its left first.

# Hundreds and thousands
百 means one hundred and 千 means one thousand. 円 comes after the entire amount and is read えん. A missing place contributes zero, so 千五円 contains one thousand and five ones.
三百円 | さんびゃくえん | 300 yen
六百円と八百円 | ろっぴゃくえん と はっぴゃくえん | 600 yen and 800 yen
千二百五十円 | せんにひゃくごじゅうえん | 1,250 yen
The consonant in 百 changes after three, six and eight. After six and eight, the small っ holds a beat before ぴゃく. For thousands, learn 三千 as さんぜん and 八千 as はっせん.
> Compare 千五円 with 千五百円. The position of 百 changes the value of 五 from five to five hundred.

# At the café
Mina has a thousand-yen note. Before reading the last line, work out whether she has enough money for both items.
パンは三百円です。 | パンは さんびゃくえん です。 | The bread costs 300 yen.
お茶は二百五十円です。 | おちゃは にひゃくごじゅうえん です。 | The tea costs 250 yen.
全部で五百五十円です。 | ぜんぶで ごひゃくごじゅうえん です。 | That comes to 550 yen.
は marks the item you are pricing. 全部で means “in total”. Both numbers end in 円, so add 300 and 250. Subtract 550 from 1,000 to get 450 yen in change.
> To ask the price before ordering, point to an item and say これはいくらですか。Replace これ with パン to ask specifically about the bread.

# Independent practice
1. Read 八百円 aloud. Where does the short pause occur?
2. Write 46 and 64 in kanji.
3. Which costs more, 千七円 or 七百円?
4. Write the price of two 300-yen drinks.
5. Ask how much the tea costs, then answer using the café price.

# Answers and explanations
1. はっぴゃくえん. Hold the small っ for one beat before the p sound.
2. 四十六 and 六十四. The first character counts tens in both numbers.
3. 千七円 costs 1,007 yen. 七百円 costs 700 yen. Compare the highest place first.
4. 六百円, read ろっぴゃくえん. Double 300 and use the special reading for 600.
5. お茶はいくらですか。二百五十円です。いくら asks for an amount and the reply can leave out the topic.$note$, $note$n5-01.pdf$note$, $note$n5-01.pptx$note$, true),
($note$50000000-0000-4000-8000-000000000002$note$, $note$N5$note$, $note$Kanji$note$, 2, $note$Time and daily routines$note$, $note$Read a clock, distinguish morning from afternoon and describe when a class starts.$note$, $note$# Hours and half hours
時 after a number means “o’clock”. Read it as じ. 今 means now, and 何時 asks for a clock time. Three hour readings deserve special attention because the number changes sound.
四時、七時、九時 | よじ、しちじ、くじ | Four, seven and nine o’clock
今、何時ですか。 | いま、なんじですか。 | What time is it now?
七時半です。 | しちじはん です。 | It is half past seven.
半 means half. Put it after the hour, so 七時半 is 30 minutes after seven. When reading 4:30, say よじはん. Keep よん for ordinary counting and use よ before 時.
> Write the three special hours from memory and add 半 to each. Read them aloud again.

# Minutes and parts of the day
分 after a number measures minutes. Its first sound alternates between ふ and ぷ. Learn a few pairs as complete words. 午前 places a time before noon and 午後 places it after noon.
一分、二分、三分 | いっぷん、にふん、さんぷん | One, two and three minutes
四分、五分、六分 | よんぷん、ごふん、ろっぷん | Four, five and six minutes
午前九時十分 | ごぜん くじ じゅっぷん | 9:10 a.m.
Start with the part of the day, then the hour, then the minutes. 午後四時十五分 is 4:15 p.m. The final 五 gives 十五分 the reading じゅうごふん. 十分 for ten minutes also has the reading じっぷん.
> Watch the position of 前 and 後. In 午前 and 午後 they refer to noon. On their own, 前 can mean “before” and 後 can mean “after”.

# A morning timetable
Read the three events in order. 毎 means every, 朝 means morning and 夜 means night. Notice which time expressions have に after them.
毎朝六時半に起きます。 | まいあさ ろくじはんに おきます。 | I get up at 6:30 every morning.
八時に家を出ます。 | はちじに いえを でます。 | I leave home at eight.
午前九時に授業が始まります。 | ごぜん くじに じゅぎょうが はじまります。 | Class starts at 9 a.m.
に attaches to the complete clock time. 毎朝 already sets the frequency, so leave it without に here. In the second line, を marks the place you leave. The last line uses が to mark what starts.
> To describe the evening, try 夜十時に寝ます。Read it as よる じゅうじに ねます. It means “I go to bed at ten at night.”

# Independent practice
1. Read 午後四時半.
2. Write 7:05 a.m. in kanji.
3. Fill in 九時半＿始まります。
4. How much time passes between getting up and leaving home in the example?
5. Ask the time and give 9:10 as the answer.

# Answers and explanations
1. ごご よじはん. 午後 identifies the afternoon and 半 adds 30 minutes.
2. 午前七時五分. Read it as ごぜん しちじ ごふん. There is no written zero before 五.
3. に belongs after 半 because the entire phrase 九時半 is the start time.
4. One hour and thirty minutes. Count from 6:30 to 7:30, then add 30 minutes.
5. 今、何時ですか。九時十分です。Use くじ for nine o’clock and じゅっぷん for ten minutes.$note$, $note$n5-02.pdf$note$, $note$n5-02.pptx$note$, true),
($note$50000000-0000-4000-8000-000000000003$note$, $note$N5$note$, $note$Kanji$note$, 3, $note$Days, dates and months$note$, $note$Decode a calendar, say common dates and tell a weekday from a day of the month.$note$, $note$# Reading weekdays
In a weekday name, the first kanji gives the day and 曜日 is read ようび. The first character may look familiar from another word. For example, 水 by itself means water and is read みず.
月曜日、火曜日 | げつようび、かようび | Monday and Tuesday
水曜日、木曜日 | すいようび、もくようび | Wednesday and Thursday
金曜日、土曜日、日曜日 | きんようび、どようび、にちようび | Friday, Saturday and Sunday
In 日曜日, the two copies of 日 have different readings. The first is にち and the last is び. On a timetable you may see just 月, 火, 水, 木, 金, 土 or 日 above a column.
> Ask 何曜日ですか (なんようびですか) when you want the weekday. Use 何日ですか (なんにちですか) for the calendar date.

# Reading a calendar date
Japanese dates usually run from the largest unit to the smallest. 年 means year, 月 means month and 日 marks the day. With a month number, 月 is がつ. With a weekday it can be げつ.
四月、七月、九月 | しがつ、しちがつ、くがつ | April, July and September
一日、二日、三日、四日、五日 | ついたち、ふつか、みっか、よっか、いつか | The first through the fifth
六日、七日、八日、九日、十日 | むいか、なのか、ようか、ここのか、とおか | The sixth through the tenth
After the tenth, many dates use the number plus にち. Learn the exceptions 十四日 (じゅうよっか), 二十日 (はつか) and 二十四日 (にじゅうよっか). A calendar date of 一日 is ついたち. A duration of one day is いちにち.
> Compare 四月 and 四日. April starts with し, while the fourth day uses the whole reading よっか.

# An invitation to study
A classmate wants to arrange a study session. Read for the date first, then find the day of the week and the time. The dialogue assumes that the fourteenth falls on a Wednesday.
試験は四月十四日です。 | しけんは しがつ じゅうよっか です。 | The test is on April 14.
その日は水曜日です。 | そのひは すいようび です。 | That day is Wednesday.
火曜日の午後に勉強しましょう。 | かようびの ごごに べんきょうしましょう。 | Let’s study on Tuesday afternoon.
その日 points back to the date already mentioned. の links Tuesday to the afternoon. The ending ましょう invites someone to join you. The proposed study session comes one day before the test.
> In today’s notes, circle every 月 and write either がつ or げつ above it. Use the word around it as your clue.

# Independent practice
1. Read 七月七日.
2. Which expression asks for a weekday, 何日 or 何曜日?
3. Write the twentieth of September.
4. Read both instances of 日 in 日曜日.
5. On what date is the study session in the invitation?

# Answers and explanations
1. しちがつ なのか. Use a month reading followed by the special date reading for the seventh.
2. 何曜日, read なんようび. 曜 is the clue.
3. 九月二十日. Read it as くがつ はつか.
4. にち and び. The full word is にちようび.
5. 四月十三日, read しがつ じゅうさんにち. Tuesday is one day before Wednesday the fourteenth.$note$, $note$n5-03.pdf$note$, $note$n5-03.pptx$note$, true),
($note$50000000-0000-4000-8000-000000000004$note$, $note$N5$note$, $note$Kanji$note$, 4, $note$Finding your way around town$note$, $note$Find the correct station exit, interpret signs and describe where a person or object is.$note$, $note$# At the station
駅 means station. 口 means mouth or opening and appears on signs for entrances and exits. Read the whole sign before choosing the reading. In 東口 the sound of くち changes to ぐち.
東口と西口 | ひがしぐち と にしぐち | East exit and west exit
南口と北口 | みなみぐち と きたぐち | South exit and north exit
入口と出口 | いりぐち と でぐち | Entrance and exit
The direction comes before 口. On a map with north at the top, east is on the right and west is on the left. Check the map’s north arrow before using that shortcut. A station sign may use 東口 for the entire east entrance and exit area.
> Look closely at 入 and 人. The first points to entering, as in 入口. The second means a person.

# Position words
Name the landmark first, add の and then the position. 上 and 下 describe above and below. 中 and 外 describe inside and outside. With 右 and 左, use the viewpoint shared by the speaker and listener.
机の上と机の下 | つくえの うえ と つくえの した | On the desk and under the desk
駅の中と駅の外 | えきの なか と えきの そと | Inside and outside the station
店の右と店の左 | みせの みぎ と みせの ひだり | To the right and left of the shop
In a full sentence the location can take に. For an object or building, follow it with あります. For a person or animal, use います. Learn 本は机の上にあります as a model for saying where an object is.
> 右 contains 口 near the bottom. 左 has 工 instead. Use these small shapes to distinguish the two when you read a sign quickly.

# Meeting outside the station
Aoi texts you from the station. Find the exit, then the shop and finally the person. Each sentence narrows down the meeting point.
東口を出てください。 | ひがしぐちを でてください。 | Please go out through the east exit.
駅の外に本屋があります。 | えきの そとに ほんやが あります。 | There is a bookshop outside the station.
私は本屋の左にいます。 | わたしは ほんやの ひだりに います。 | I’m to the left of the bookshop.
を marks the exit you pass through. In the second sentence, に marks a place and が introduces the bookshop. In the last sentence, は sets the speaker as the topic. The final verb changes because Aoi is a person.
> If you cannot find the east exit, ask すみません、東口はどこですか。The opening すみません politely gets someone’s attention.

# Independent practice
1. What is the reading of 北口?
2. Write “under the desk” with の.
3. Choose あります or います for 猫は駅の外に＿。
4. Where does Aoi ask you to meet her?
5. Ask where the west exit is.

# Answers and explanations
1. きたぐち. 北 is north and 口 becomes ぐち in this sign.
2. 机の下, read つくえの した. The desk is the landmark.
3. います because 猫 is a cat. The location is outside the station.
4. Outside the east exit, to the left of the bookshop. 本屋の左 supplies the final detail.
5. 西口はどこですか。Read it as にしぐちは どこですか. Topic は sounds like wa.$note$, $note$n5-04.pdf$note$, $note$n5-04.pptx$note$, true),
($note$50000000-0000-4000-8000-000000000005$note$, $note$N5$note$, $note$Kanji$note$, 5, $note$Everyday actions in kanji$note$, $note$Read common verbs in context and use their endings to describe plans, habits and past events.$note$, $note$# How to read a verb
The kanji carries the central meaning. The kana after it, called okurigana, help you recognize the word and its form. In 食べます, the kanji supplies た and the kana supply べます. Start with the whole verb.
食べる、食べます | たべる、たべます | To eat, in dictionary and polite forms
飲む、飲みます | のむ、のみます | To drink
見る、見ます | みる、みます | To see or watch
食べる and 見る drop the final る before ます. 飲む changes む to み before ます. Keep each dictionary form beside its polite partner so you learn the change along with the word.
> 行きます (いきます) means “go” and 来ます (きます) means “come”. Listen for the initial い. The dictionary form of 来ます is 来る (くる).

# Objects and endings
を is written with the kana wo and usually pronounced o as a particle. Put it after the object. Read the last few kana of the verb to find out when the action happens and whether it happens at all.
音楽を聞きます。 | おんがくを ききます。 | I listen to music.
新聞を読みません。 | しんぶんを よみません。 | I don’t read the newspaper.
名前を書きました。 | なまえを かきました。 | I wrote my name.
For these polite forms, replace ます with ません for a negative or ました for a completed action. Use ませんでした for a past negative. 読みませんでした means “did not read”. The character 読 stays the same.
> 聞きます can mean “listen” or “ask”. 音楽を聞きます means listening to music. 先生に聞きます means asking a teacher. The nearby noun helps you decide.

# A message after class
Read Mina’s message once without looking at the translation. Mark what she did, what she skipped and what she plans to do.
昨日、図書館で本を読みました。 | きのう、としょかんで ほんを よみました。 | Yesterday I read a book at the library.
テレビは見ませんでした。 | テレビは みませんでした。 | I didn’t watch TV.
明日、学校に行きます。 | あした、がっこうに いきます。 | Tomorrow I’ll go to school.
で marks where the reading happened. は draws attention to TV as a contrast with the book. に marks the destination of 行きます. 明日 makes the future meaning clear even though the verb also works for a routine.
> Try rewriting the last line as a past event. Change 明日 to 昨日 and 行きます to 行きました. The place and its particle can stay the same.

# Independent practice
1. Read 食べます and 飲みます.
2. Fill in 本＿読みます。
3. Make 書きます a past negative.
4. Which action did Mina skip yesterday?
5. Say “Tomorrow I will drink tea at school.”

# Answers and explanations
1. たべます and のみます. Notice the kana べ and み before ます.
2. を. The book is what you read.
3. 書きませんでした, read かきませんでした. Keep 書き and add the past negative ending.
4. She did not watch TV. 見ませんでした carries both past and negative meanings.
5. 明日、学校でお茶を飲みます。で marks the place of the action and を marks the tea.$note$, $note$n5-05.pdf$note$, $note$n5-05.pptx$note$, true);
