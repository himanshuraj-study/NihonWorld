# NihonWorld product requirements

Draft v0.1 for owner review · 14 December 2026 · Based on the NihonWorld master handover v0.1

## Learning outcome

An English-speaking beginner should be able to recognize, hear and type kana, recall basic vocabulary and use those skills in everyday situations. The responsive web experience follows Learn → Practise → Explore → Apply → Master. Practical communication and JLPT preparation are long-term goals.

Measure progress with unaided recall, listening accuracy, delayed review performance and recurring mistakes. Report lesson completion separately from mastery. XP alone cannot establish mastery. Numerical targets remain open.

## MVP scope and acceptance

The 26 features below are confirmed. The checks are proposed for review before implementation. All are pending. Criteria describe the full MVP unless a development stage is named.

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
| L05 | Basic vocabulary | Learners encounter words alongside kana and can review their readings, English meanings and usage. |
| P01 | Multiple-choice quizzes | Choosing an answer records one attempt and gives accurate feedback before advancing. |
| P02 | Flashcards | Hide the answer until reveal, then record a recall rating for review. |
| P03 | Matching games | Correct pairs remain matched. Incorrect pairs can be tried again and count toward mistake history. |
| P04 | Listening exercises | Learners hear a prompt before seeing the answer. Replay does not create another attempt. |
| P05 | Typing exercises | Accept an approved spelling without multiple-choice hints. Show the expected answer after a mistake. |
| P06 | Spaced repetition | With a controlled clock, review outcomes update the interval and due date. Due items reappear after reload. |
| I01 | AI Sensei chatbot | Request an English explanation of a selected mistake. An unavailable provider leaves the lesson usable. |
| I02 | AI-generated questions | Generate level-appropriate practice on request. Reject invalid responses and offer verified practice instead. |
| I03 | AI voice conversations | On a supported device, complete a spoken exchange. If microphone access is denied, offer text chat. |
| W01 | Explorable 2D village | Traverse one original top-down village using desktop and mobile controls. Buildings and boundaries block movement appropriately. |
| W02 | Interactive NPCs | Approach a character, start dialogue, close it and regain movement. Scripted dialogue works without AI. |
| W03 | Language quests | An NPC launches a relevant exercise. Success updates the same progress record as practice and grants the quest reward once. |
| W04 | Multiplayer | Two players on separate devices invite by friend ID or username, decline or accept, then complete an accepted 1v1 duel with synchronized questions, timer, scores and results. |
| G01 | XP and levels | A qualifying event awards the configured XP once and updates the level when a boundary is crossed. |
| G02 | Daily streak | Two qualifying activities on the same day count once. Test consecutive and missed days under the approved timezone policy. |
| G03 | Achievements and badges | Meeting a criterion unlocks its badge once. It remains visible after reload. |
| G04 | Daily quests | Qualifying actions update today's quest. Repeated claims cannot duplicate rewards, and a new day refreshes the quest. |

## Requirements across features

**Mistakes and personalized revision.** Record learner or local guest identifier, lesson and question IDs, item, submitted and correct answers, timestamp and attempt count. Retain review history, difficulty, interval and next review date. Compute accuracy, recurring confusions, weak items and review recommendations in ordinary code. For example, repeated confusion between し and ち should lead to targeted practice after reload, with zero background AI calls.

**Learning content.** Use stable IDs for courses, levels, units, lessons, characters, vocabulary and exercises. Store prerequisites and availability as data. Reuse the question engine in lessons, practice, quests, revision and duels. Verify core content independently of AI. Track sources and licenses for audio, stroke data and art.

**Accounts and multiplayer.** Use dummy identities during development. Before public launch, require real authentication, persistent profiles, cross-device sync and server-side access checks. Keep guests out of multiplayer pending secure identity design. Validate answers and rewards on the server. Test expired invitations, reconnects, ties and duplicate submissions. Ordinary duels remain free and use no AI tokens.

**AI and costs.** Start with mocks. Keep provider credentials on the server. Share a budget across Sensei and AI NPCs. Enforce per-user and global limits and count requests and input/output tokens separately. Send only relevant context on request. Test exhausted quota with lessons, scripted NPCs, quests and ordinary duels still available. Verify service terms and costs before integration.

**Usability.** Check keyboard navigation, focus return, readable Japanese text, accessible feedback, audio controls and narrow-screen layouts. Test the learning flow on desktop and mobile before release.

## Boundaries

Show Kanji and JLPT N5, N4, N3, N2 and N1 as disabled Coming Soon entries. Verify that direct navigation cannot start those courses. Defer subscriptions, billing, premium enforcement, additional villages, ranked tournaments and PWA work. Use original village art and no copied game assets.

## Decisions for review

| Decide before | Open questions and candidate choices |
| --- | --- |
| Wireframes | Structured unlocks with free exploration? How should Romaji fade, guest progress transfer, daily goals and mobile controls work? |
| Curriculum | Consider 5–10 minute lessons, 16 units per script and 150–200 words. Choose verification sources, pronunciation recordings and stroke data. |
| Practice | Choose review algorithm and settings, retry rules and mastery evidence. SM-2, unlimited attempts and a 70% threshold are proposals. |
| Gamification | Define XP values, farming limits, levels, badges, streak timezone, eligible activities and missed-day behavior. |
| AI | Select provider, quotas, voice support, pronunciation assessment scope, privacy and conversation retention. |
| Village and multiplayer | Decide customization, area unlocks, cosmetics, NPC memory, co-exploration, stranger matchmaking, duel length and disconnect rules. |
| Release | Verify hosting, data retention, free-tier limits, operating budget and performance targets. Defer pricing to future commercial planning. |

See the [roadmap](../ROADMAP.md) for review stages and release checks.
