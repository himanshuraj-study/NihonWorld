# NihonWorld product requirements

Learning dashboard (#124). Show Hiragana, Katakana, Kanji, grammar, reading and listening together in the desktop progress column and mobile Progress tab. Count passed lessons for the first four paths and finished quizzes for reading and listening. Suggest due reviews before partial quizzes, then rotate unfinished paths by day. Guest scores appear only for paths with browser storage. Keep unavailable scores distinct from zero and allow retry. Use existing progress records and award no extra XP.

Village visuals (#101). Use device-local dawn, day, dusk and night lighting with manual previews. Keep characters readable, mark available quests and collected side stamps, and respect reduced motion for resident and marker animations. Shop decoration leaves paths and rewards unchanged.

School square (#97, #99). Keep touch navigation alongside the directional pad and keyboard. Hana, Ren, Yui, café host Mio and convenience store clerk Sora offer replayable side quests. Guests collect local stamps. The first verified completion per account and side quest earns a synced stamp, 30 XP and a study day. Older local stamps remain visible and require a replay for account credit. The two story quests remain unchanged.

Mobile study (#93). At dashboard phone widths, show one kana or kanji card at a time with direct selection, five vocabulary results per page and compact quiz controls. Keep all cards visible on desktop and share scoring and lesson progress.

Mobile dashboard (#91). At 780 CSS pixels and below, keep the current lesson, due reviews, writing systems and quick links on Home. Use bottom navigation for Home, Learn, Village, Tools and Progress. Learn groups the daily plan and expandable Hiragana path. Preserve desktop navigation and share account, guest and lesson state across layouts.

Draft v0.2 for owner review · 14 December 2026 · Based on the NihonWorld master handover v0.1

## Learning outcome

An English-speaking beginner should be able to recognize, hear and type kana, recall basic vocabulary and use those skills in everyday situations. The responsive web experience follows Learn → Practise → Explore → Apply → Master. Practical communication and JLPT preparation are long-term goals.

Measure progress with unaided recall, listening accuracy, delayed review performance and recurring mistakes. Report lesson completion separately from mastery. XP alone cannot establish mastery. Numerical targets remain open.

## Step 6.1 — Confirmed learning and progression decisions

1. Lessons unlock sequentially from the learner's starting point.
2. Romaji fades gradually as learners progress. Learners can toggle it on or off.
3. A lesson score of 70% or higher unlocks the next lesson. This threshold does not determine long-term mastery.
4. Below 70%, provide explanations and allow unlimited retries.
5. Learners choose their own daily learning goal.
6. The MVP includes 100 basic vocabulary words.
7. An MVP placement test lets learners skip beginner lessons based on their results.

Proposed checks include testing scores just below and exactly at 70%, retrying repeatedly, changing the daily goal and toggling Romaji after it fades.

## Step 6.2 — Confirmed practice and revision decisions

1. Schedule spaced reviews at fixed intervals of 1, 3, 7 and 14 days.
2. Offer four flashcard ratings after reveal — Forgot, Hard, Good and Easy.
3. A standard practice session has 10 questions.
4. Explain mistakes immediately and repeat missed items later in the same session.
5. Mix due reviews, weak items and recent lessons in recommended practice.
6. Mastery requires successful recognition, typing and listening across multiple days.
7. Keep mastery after one incorrect review answer. Remove it after two consecutive incorrect review answers for that item.

Proposed checks include a miss on the final question, persistence across reloads and a correct answer between two misses. Confirm timing, repeat counting and mastery details before implementation.

## Step 6.3 — Confirmed gamification decisions

1. Award 20 XP per lesson, 10 XP per practice session and 30 XP per quest.
2. Only first completions and scheduled reviews qualify for XP. Replaying completed content outside review earns no additional XP.
3. Increase the XP required for each successive level.
4. Completing any learning activity counts toward the streak, including a village language quest.
5. Use device-local time to determine streak days.
6. Allow an earned streak freeze to protect a missed day.
7. Offer one daily quest.

The Hiragana daily challenge prioritizes due and missed kana. Four first-try successes out of five earn 5 bonus XP once per local completion day, alongside eligible practice XP. Award badges on the first and seventh distinct successful days. Corrections support learning and a new attempt can qualify after a failed round.

The homepage daily study plan (#85) uses the active guest or account history. It opens the current Hiragana lesson or, after all lessons pass, the lesson with the lowest best score. After the first pass, learners can review up to ten due kana at a time, then revisit recent misses. The daily challenge switches to extra practice after a win and resets at local midnight. The plan uses existing progress and reward rules.
8. Award badges for learning, streak, village and duel milestones.

## Step 6.4 — Confirmed AI Sensei decisions

Free practice feedback — Guests and signed-in learners can compare missed Hiragana choices in English and Japanese and retry the contrast locally. This uses curriculum data and consumes no provider allowance. Paid AI activation is deferred.

1. Compare providers on cost and quality before choosing one.
2. During testing, limit each registered learner to five AI requests per day across AI features, subject to provider and global limits.
3. Give guests a scripted demo only, with no provider calls.
4. Display English and Japanese explanations side by side.
5. Save text chat history only on the current device. Exclude it from account sync.
6. Ask for consent each time before sending a mistake summary. If declined, omit the summary.
7. Use tap-to-start and tap-to-stop voice controls.
8. Show recognized text for comparison with the target phrase.

The proposed first implementation slice and its open decisions are recorded in the [Sensei pilot design](../architecture/SENSEI-PILOT-DESIGN.md). Existing decisions above remain in effect.

## Step 6.5 — Confirmed village and multiplayer decisions

1. Start with the school and village square. Unlock additional areas through lessons.
2. Let players choose a preset avatar and outfit colors.
3. Unlock cosmetics through achievements.
4. NPCs remember quest progress and learning milestones across visits.
5. Only Sensei offers AI conversation. Other NPCs use scripted interactions.
6. Online players share the village and can see one another.
7. Restrict duels to friends. Sharing a village does not enable stranger matchmaking.
8. Each duel contains 10 questions.
9. Allow 10 seconds per question.
10. Allow 30 seconds to reconnect after a disconnect. If the player does not return in time, cancel the duel without XP for either player.
11. When scores tie, the player with the lowest total time spent on correctly answered questions wins.

School square shows up to 30 other signed-in players with their village avatar and display name. Players appear while their village view is active and drop out after eight seconds without an update. Guest visits remain local.

## Step 6.6 — Confirmed interface and preference decisions

1. Return learners to their last lesson.
2. Use an illustrated Japanese stationery style for learning screens and pixel art for the village.
3. Default to the dark theme.
4. Provide a directional pad for mobile village movement.
5. Begin fading Romaji after three correct recalls per item. Keep the learner toggle available.
6. Offer daily goals of 5, 10, 15 or 30 minutes.
7. Ask before importing guest progress into a new account.
8. Let learners choose during onboarding whether pronunciation audio plays automatically.
9. Offer an optional daily browser reminder.

## MVP scope and acceptance

The home header provides a learning menu on the left and separate Profile and Settings controls on the right. Settings includes About and account actions for the current session. Learners can save learning and text size preferences in the current browser. Guests can also edit their local profile, village appearance and ambience preference there. The home footer links to available learning, village and project information.

Signed-in email accounts can change their password under Settings → Account by entering their current password and confirming the new one.
Email sign-in and session restoration open the account dashboard automatically. The dashboard uses the saved account profile or the display name provided at signup. Learners sign out or use an unsigned-in browser session to access guest learning. Guest progress is copied only through the explicit import preview and confirmation.

Signed-in learners enter School square with their account avatar. Sensei and Aoi remember restored words and completions across devices. Each quest awards XP once per account, including imported completions. Replays count toward study days. Guest checkpoints stay local.
Learners can request a password reset from sign-in. An invalid or expired link offers a route back to request a new link. A verified recovery link lets the learner set a new password and return to sign-in.

The original 26 features and the placement test added in Step 6.1 are confirmed. The checks are proposed for review before implementation. Criteria describe the full MVP unless a development stage is named.

| ID | Feature | Proposed acceptance check |
| --- | --- | --- |
| A01 | Registration and login | A dummy account opens its profile. Invalid test details show a recoverable error. Mock registration collects no real credentials. |
| A02 | Personal dashboard | After a practice session, the learner sees updated course progress, statistics, due reviews and weak items. |
| A03 | Saved progress | Reloading restores completed lessons and review history for the active learner. Switching profiles keeps their histories separate. |
| A04 | Guest mode | Without signing in, complete a lesson, practise, visit the village and resume locally after reload. |
| L01 | Complete Hiragana | A content audit covers all 46 basic characters, modified sounds, combinations and script rules. Each is reachable through lessons and practice. |
| L02 | Complete Katakana | Audit the equivalent coverage for Katakana, including long vowels and loanword examples. |
| L03 | Character pronunciation | Play and replay verified audio for each taught sound without an AI request. A failed clip offers a retry. |
| L04 | Animated stroke order | Each basic character has a replayable animation matching verified stroke sequence and direction. |
| L05 | Basic vocabulary | Verify 100 distinct words taught alongside kana, with readings, English meanings and usage. |
| L06 | Placement test | Verify that a qualifying result skips the appropriate beginner lessons and that sequential unlocking resumes at the assigned lesson. |
| P01 | Multiple-choice quizzes | Choosing an answer records one attempt and gives accurate feedback before advancing. |
| P02 | Flashcards | Hide the answer until reveal, then verify that each of the four ratings can be recorded. |
| P03 | Matching games | Correct pairs remain matched. Incorrect pairs can be tried again and count toward mistake history. |
| P04 | Listening exercises | Learners hear a prompt before seeing the answer. Replay does not create another attempt. |
| P05 | Typing exercises | Accept an approved spelling without multiple-choice hints. Show the expected answer after a mistake. |
| P06 | Spaced repetition | Use a controlled clock to verify all four fixed review intervals and persistence of due items after reload. |
| I01 | AI Sensei chatbot | Verify bilingual explanations, device-only history and consent on each summary request. Test both consent outcomes. An unavailable provider leaves the lesson usable. |
| I02 | AI-generated questions | Generate level-appropriate practice on request. Reject invalid responses and offer verified practice instead. |
| I03 | AI voice conversations | On a supported device, start and stop a spoken exchange by tapping and compare recognized text with the target. If microphone access is denied, offer text chat. |
| W01 | Explorable 2D village | Check that only the school and square start unlocked. Test movement with keyboard and mobile directional pad. Buildings and boundaries block movement appropriately. |
| W02 | Interactive NPCs | Approach a character, start dialogue, close it and regain movement. Scripted dialogue works without AI. |
| W03 | Language quests | An NPC launches a relevant exercise. Success updates the same progress record as practice and grants the quest reward once. |
| W04 | Multiplayer | Verify shared presence on two devices. Block non-friend duels. Test friend ID or username invitations, acceptance and decline, 10 synchronized 10-second questions, scores, time-based tiebreaks and reconnect expiry. |
| G01 | XP and levels | Verify 20/10/30 XP for first lesson/practice/quest completions, zero for ordinary replays and eligibility for scheduled reviews. Check increasing level thresholds. |
| G02 | Daily streak | Two qualifying activities on the same day count once. Test local midnight and missed days with and without an earned freeze. |
| G03 | Achievements and badges | Meeting a criterion unlocks its badge once. It remains visible after reload. |
| G04 | Daily quests | Qualifying actions update today's quest. Repeated claims cannot duplicate rewards, and a new day refreshes the quest. |

## Requirements across features

**Mistakes and personalized revision.** Record learner or local guest identifier, lesson and question IDs, item, submitted and correct answers, timestamp and attempt count. Retain review history, difficulty, interval and next review date. Compute accuracy, recurring confusions, weak items and review recommendations in ordinary code. For example, repeated confusion between し and ち should lead to targeted practice after reload, with zero background AI calls.

**Learning content.** Use stable IDs for courses, levels, units, lessons, characters, vocabulary and exercises. Store prerequisites and availability as data. Reuse the question engine in lessons, practice, quests, revision and duels. Verify core content independently of AI. Track sources and licenses for audio, stroke data and art.

**Accounts and multiplayer.** Use dummy identities during development. Before public launch, require real authentication, persistent profiles, cross-device sync and server-side access checks. Keep guests out of multiplayer pending secure identity design. Validate answers and rewards on the server. Test expired invitations, reconnects, ties and duplicate submissions. Ordinary duels remain free and use no AI tokens.

Signed-in learners receive a shareable eight-digit Player ID when first opening the player directory. Search accepts the short ID or a previously shared long Player ID. An exact-ID search returns the player’s display name and short Player ID. It exposes no email, sign-in identifier, or learning data. Player lookup is separate from friend requests and duels.

Signed-in learners can send a friend request from a Player ID search result. The recipient can accept or decline, the sender can cancel, and either friend can remove the connection. The friends list shows display names and Player IDs.

The friends leaderboard compares server-recorded duel XP for the signed-in learner and accepted friends during the current Monday–Sunday UTC week. Positive scores receive weekly ranks, tied scores share a rank, and zero scores stay unranked. Rank badges are temporary and grant no additional XP.

Accepted friends can send Hiragana duel invitations from the friends list. Each pair can have one pending invitation at a time, valid for 15 minutes. The recipient can accept or decline, and the sender can cancel. Removing the friendship clears its invitations. Both players join the accepted duel to start ten shared questions using the Vowels and K-row. Each question stays open for ten seconds. Both scores are shown at the end. Equal scores and equal correct-answer times are a draw.

A completed duel earns each player 5 XP if they answered at least once correctly, up to three rewarded duels per player per UTC day. The first completed duel earns the First Duel badge. Canceled duels give no rewards. Match history records completed and canceled duels from the launch of duel rewards.

**AI and costs.** Start with mocks. Keep provider credentials on the server. Share the daily allowance across chat, generation and voice. Test that a sixth request is blocked and that guest demos consume no quota. Enforce per-user and global limits and count requests and input/output tokens separately. Send only relevant context on request. Test exhausted quota with lessons, scripted NPCs, quests and ordinary duels still available. Verify service terms and costs before integration.

**Usability.** Check keyboard navigation, focus return, readable Japanese text, accessible feedback, audio controls and narrow-screen layouts. Test the learning flow on desktop and mobile before release.

Browser Back and Forward restore in-app screens, including learning library views and lesson or practice screens. Answering a question stays within the current assessment history entry.

## Boundaries

The public learning library explains why to learn Japanese, how to study it, and how Hiragana, Katakana and Kanji work together. Its starter vocabulary list reuses words from the Hiragana and Kanji lessons and supports filtering by script or lesson. Kanji entries include an example sentence with a kana reading and an English translation. The full 100-word curriculum remains separate.

The Japanese guide includes a staged learning roadmap with practical checkpoints, pronunciation and sentence structure, illustrated dialogues with Aoi and Sensei, everyday phrases, and a short study routine. Its modified-kana lesson teaches dakuten and handakuten in Hiragana and Katakana with a chart and reading practice.
The homepage offers a choice of all three writing systems. Hiragana opens its lesson path like Katakana (#95). The mobile banner still opens the current lesson directly. Kanji (#87) preserves the first six lessons and expands to 75 four-character lessons. The N5 foundation has 100 characters and the N4 study sequence adds 200. These are independent study targets. Each lesson includes selected readings, two word examples per character, contextual sentences, a memory cue and a quiz on meanings and word readings. A shared PDF handbook is available in Kanji and the Study Library. Katakana opens study cards and reading quizzes for the 46 basic characters, with loanword examples and an introduction to the long vowel mark.

The JLPT information centre (#89) is open to guests and members. Cover eligibility, dated Indian exam and fee information, local hosts, registration, test-day arrangements, N5–N1 format, scaled scoring and preparation. Distinguish past examples from confirmed upcoming dates. Review official JLPT and local host notices before each session. Keep practice materials linked to the original publishers. Registration and fee collection remain with official hosts.

Signed-in learners resume their last Katakana row and saved quiz checkpoint across devices. The Katakana path uses the same illustrated rows, study card layout, and assessment screens as Hiragana. It marks rows with a best score of at least 70% as completed. Guest Katakana practice is session-only.

Both kana paths include four dakuten rows and the handakuten P-row. Each row has five study cards and a graded quiz. Hiragana unlocks them in order after the basic rows. Katakana keeps open row selection. New scores use the same storage as the existing rows, and the Basic Hiragana badge still requires the original ten rows.

Both paths also introduce small ゃ・ゅ・ょ and ャ・ュ・ョ through two lessons with six common combinations each. These lessons compare the timing of full-size and small kana and use the existing quiz and progress flows.

Each path includes a lesson on small っ or ッ and a lesson on long vowels. The five-word quizzes use examples specific to each script. The [bundled word audio](AUDIO-CREDITS.md#timing-lesson-words) plays on lesson cards and in listening drills without a Japanese system voice.

These timing lessons also include optional listening drills. Play a word to enable its two spelling choices, replay it as needed and see the answer after selecting a choice. The drills show a practice score and the separate lesson assessment determines saved completion.

Kanji opens to study cards, with the last lesson selected for signed-in learners. A saved quiz checkpoint can be resumed from the study cards across devices. The lesson selector marks lessons with a best score of at least 70% on a full quiz as completed. Guest Kanji practice is session-only.

Each beginner Kanji study card offers an animated stroke-order diagram with numbered starting points, replay and individual stroke controls.

JLPT N5, N4, N3, N2 and N1 have clickable Coming Soon previews. The JLPT course previews describe planned videos, PDF guides, PowerPoint slides and NihonWorld completion certificates. They do not offer enrollment, course delivery or official JLPT credentials. The university pitch is a preview of the proposed courses. Pricing, sales and certificate criteria remain open. Defer subscriptions, billing, premium enforcement, additional villages, ranked tournaments and PWA work. Use original village art and no copied game assets.

## Proposed interface checks

Test resuming a lesson with dark mode, each daily goal and both audio preferences. Verify that two correct recalls leave Romaji unchanged and the third begins fading only that item. Test manual override. Declining import must leave account progress unchanged. Declining browser notifications must allow learning to continue.

## Remaining design details

| Decide before | Open questions and candidate choices |
| --- | --- |
| Wireframes | Define the first visit without a last lesson, small-screen bilingual layout and reminder scheduling. |
| Curriculum | Define placement scoring and starting lessons. Consider 5–10 minute lessons and 16 units per script. Choose verification sources, pronunciation recordings and stroke data. |
| Practice | Confirm the schedule anchor, handling after the last review, rating effects, repeat counting, minimum days and mastery recovery rules. |
| Gamification | Specify the level curve, review and duel reward amounts, badge criteria, freeze earning and timezone-change handling. |
| AI | Compare providers, define voice request counting, quota reset time, global budget, local history deletion and provider data handling. |
| Village and multiplayer | Map lesson unlocks, define shared presence limits and resolve identical tiebreak times. |
| Release | Verify hosting, data retention, free-tier limits, operating budget and performance targets. Defer pricing to future commercial planning. |

See the [roadmap](../ROADMAP.md) for review stages and release checks.

## Learner profile

Guests can edit their display name, select an avatar preset and customize hair and unlocked outfit colors. Preview changes from three angles before saving to this browser or cancel to discard them.
The editor supports idle breathing, walking and automatic blinking. Pause shows a still pose and is the default for reduced motion.
Profile shows XP, level, streak, badges and Hiragana completion separately from mastery. Signed-in learners sync practice sessions, study dates, and avatar appearance. Streaks and badges are calculated from that account history. Learners can explicitly open the guest learning import from the account screen, review proposed score changes, new records and projected rewards, and confirm before anything is copied. Change the account name and avatar separately in the profile editor.

The guest profile shows the last seven local dates through today. Selecting a date reveals its study status and streak. A protected day preserves the streak without counting as a study day.

### Private Sensei pilot (#47)

The owner approved testing Gemini 3.1 Flash-Lite on one verified adult account in India only. Keep billing unlinked. Use the server secrets GEMINI_API_KEY and SENSEI_PILOT_USER_ID. Remove the pilot secret to disable access before any billing change. Public AI rollout and paid access remain unapproved. Only send an explicitly submitted question, with a free-tier data-use notice. Reserve one of five daily requests shared with quiz and voice previews before each call. Built-in explanations remain free even during outages. AI answers never update grades or XP.

### Sensei follow-ups (#49)

New questions send only the current prompt. A follow-up may include the immediately preceding question and reply when explicitly selected. Show that choice before submission and reset it on success. Save up to five exchanges per account in the current browser tab with a clear action. Keep the existing shared limit and private eligibility. Respect reduced motion for the tutor portrait.

### Sensei pronunciation (#51)

Tap Listen or Slow to hear Japanese passages in tutor replies and study summaries using a browser voice. Tap Stop to interrupt. Prefer installed Japanese voices and disclose that the browser may use an online voice. Playback uses no Gemini quota and does not require microphone access. Keep answers readable when a voice is unavailable.

### Everyday conversations (#53)

Guests and signed-in learners can practise ordering a meal, shopping or meeting Aoi in Ask Sensei. Each three-turn dialogue has branching replies, optional romaji and English, browser pronunciation, corrective hints and a replayable recap. Learners choose from scripted replies. Practice is session-only, consumes no AI requests and awards no XP.

### Conversation rewards (#55)

This supersedes the session-only and zero-XP rules in #53. Award 10 XP and a study day on first completion of each scene, with First conversation after one scene and World traveller after all five. Any starter opens the station. All three starters open the hotel. Store completed paths locally for guests and privately on the account for signed-in learners. Include only missing completions in the confirmed guest import. In-progress replies remain session-only.

### Conversation speaking practice (#57)

After selecting a valid reply in any scene, guests and members may practise it using on-device Japanese recognition, private record-and-replay, or typed comparison. Show the target, recognized text and reading differences. Feedback compares words and does not score accent. Discard recordings when leaving the reply. Speaking is optional, consumes no AI allowance and never changes rewards.

### Free beginner grammar (#59)

Six N5-level grammar lessons teach topic marking, questions, noun connections, objects, action locations and clock times. Each includes examples, a guided sentence builder and four quiz items with explanations. Three correct answers meet the 70% threshold. Save best completed quiz scores locally for guests and on the account for members. Resume at the first unpassed lesson. Each first pass earns 20 XP and a study day. Only import improved results after preview and confirmation. The separate JLPT video and certificate courses remain previews.

### Grammar review (#61)

Completed grammar quizzes queue missed questions even on lower scores. Review up to ten due questions at a time, explain answers, repeat errors and schedule successful corrections after 1, 3, 7 and 14 days. Reviews preserve lesson scores and award no extra XP. Guest schedules stay local and signed-in schedules sync privately. Existing best answers supply missing history when available.

### Short reading practice (#63)

Guests and members can freely choose three beginner stories, toggle furigana and translations, and consult a glossary. Each four-question check explains answers using a numbered line from the story. Learners can repeat just the missed questions or restart the quiz. Results do not affect lesson unlocks or XP.

### Story listening and progress (#65)

Play the whole passage or individual sentences with a Japanese browser voice, highlighting the active line. Changing speed replays the current sentence. Full quizzes save after each advance and retain the best completed score. Resume the most recent unfinished quiz. Guest results stay in the browser and members sync via their account. Missed-only retries and playback position are temporary.

### Listening comprehension (#67)

Guests and members can listen to three [recorded conversations](AUDIO-CREDITS.md#listening-conversations). Each scene reveals three questions after playback ends, allows unlimited replay and explains each answer. Show the bilingual transcript after the round or if audio fails. Retry missed questions or restart. Practice scores stay in the session and do not award XP.

Listening paths (#119) offer six independent N5 and six N4 practice conversations. Use bundled audio at slow, normal or faster speed. Replay from a clue after answering or from each transcript line after finishing. Track the best full-round score during this visit only. Retrying missed items cannot replace the full score.

Listening sync (#121) supersedes visit-only scores for members. Save each confirmed answer, resume partial quizzes on opening or refreshing Listening, and retain the best three-question result. A stale device must refresh before writing. Prioritise the oldest due mistakes and group them by recording. A miss resets the question to today. Correct due answers schedule reviews in 1, 3, 7 and 14 days, followed by a final check. Use UTC dates. Reviews preserve quiz scores and partial answers. Guest results stay in memory. No XP changes.

### Ask Sensei study room (#69)

Show one activity at a time with illustrated navigation for questions, conversations, the mini quiz, speaking and study summaries. Browser history follows activity changes. Preserve quiz and dialogue progress while switching activities within the study room. Stop playback and release the microphone on leaving an activity. Existing consent, guest access and request limits still apply.

### Speaking prompt playback (#71)

Ask Sensei’s three fixed speaking prompts use [bundled audio](AUDIO-CREDITS.md#sensei-speaking-prompts) at normal or 0.65× speed. They require no Japanese system voice or microphone. Other tutor replies continue to use browser speech.

### Study summary and question audio (#73)

Both study tips and the four built-in explanations, including history, use bundled recordings at normal and slow speeds. Dynamic replies still use browser speech.

### Study Library (#75)

Five free, illustrated N5 foundation chapters cover introductions, belongings, daily routines, ordering food and directions. All are open for reference with searchable vocabulary, grammar examples, dialogues, writing prompts and five-question exercises. A full quiz meets the 70% threshold at four correct answers. Retrying missed questions is practice only. These chapters award no XP or certification and the planned video courses remain previews.

Best scores and bookmarks belong to the signed-in account or the guest browser. Notes and the last section read stay in this browser, separate for each profile.

### Reading materials (#77)

Study Library now opens a reading room. The five interactive chapters from #75 remain under N5 practice with their progress intact. Public notes, PDFs and slides are grouped by level, subject and chapter. The owner requested five replaceable N5 samples. The included sample files are public website assets even when a sample entry is later unpublished. New uploads use private storage and only published attachments are available to students.

The designated editor can write long notes with a contents list, add or replace a PDF and PowerPoint up to 20 MB each, preview drafts and explicitly publish or unpublish. Students can print notes, read PDF files in supported browsers and view PPTX text by slide. Original downloads preserve slide graphics and support legacy PPT. Keep paid course delivery and certification separate.

### Teacher dashboard (#79)

Study Library editors manage free course outlines by level and subject. Saving an arrangement renumbers the whole group starting at one, including drafts, without changing visibility, resource IDs or attached files. Reject stale or incomplete lists. Editing material and publishing still use the library editor.

The dashboard shows distinct signed-in readers and download clickers across the library and per chapter, plus chapter counts by format, for the last 7 or 30 UTC calendar days including today. Exclude editor previews, draft activity and guests. Keep only the latest day per account, material and action. Prune entries outside the reporting window on new activity. The editor sees totals only. Opening a file does not establish that a student completed it. Reports must never block reading.

On phones (#103), group player search and ID, friends, duel invitations and results into separate views. Keep the timer, kana and answer choices together during each duel round.

The mock examination centre (#105) offers guests and members independent 30-question N5 and N4 practice papers. Each uses six minutes for vocabulary, fourteen for grammar and reading, and five for listening, with untimed breaks. Keep attempts in the current tab per learner. Mark blanks as zero, explain every answer and prioritise revision by accuracy. Never convert raw marks to JLPT pass predictions.

For signed-in learners (#107), sync completed paper scores by skill and level. Show the latest ten per level with averages, best scores and changes. Exclude early exits. Individual answers and guest attempts stay in the tab.

Full-length independent mocks (#109) use official section timings, with 78 N5 or 94 N4 original questions and replayable audio. Store scores separately from the 30-item short mocks. No scaled score prediction.

Mistake Notebook (#111) saves the latest incorrect choice per level, paper type and stable slot after submission. Skip blanks and early exits. Store guest mistakes on this browser only and signed-in mistakes privately on the account. Practise up to ten due items per round. Schedule correct retries after 1, 3, 7 and 14 days before the final mastery check. Wrong retries reset to today. Exam scores stay unchanged.

The daily plan (#113) uses the selected goal as an estimated time budget. Prioritise due notebook and kana reviews, suggest a lesson and target the skill with the most unresolved JLPT mistakes. Rotate skills when there are none. Keep extra activities accessible without awarding XP for opening them.

Grammar paths (#115) expand the six original lessons in place to twelve N5 and twelve N4 lessons. Keep the first six IDs and grading keys. Pass N5 before N4. Retain the existing quiz, first-pass XP and review rules. Level labels are independent study guidance. Examples are original. See the [Japan Foundation Irodori reference](https://www.irodori.jpf.go.jp/en/elementary01/pdf.html).

Reading paths (#117) expand the three existing stories to six N5 and six N4 practice readings. Both levels are open. Preserve earlier checkpoints, optional readings and translations, glossary, four-question quizzes and line-specific feedback. The level labels are independent study guidance.
