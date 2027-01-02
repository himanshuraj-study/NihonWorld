<h1 align="center">🌸 NihonWorld</h1>

<p align="center">
  <strong>Learn Japanese through illustrated lessons, everyday conversations and village quests.</strong><br>
  Beginner Japanese · JLPT N5 and N4 practice · Mobile and desktop
</p>

<p align="center">
  <a href="https://nihon-world.vercel.app/"><strong>Open NihonWorld ↗</strong></a> ·
  <a href="#try-a-conversation">Try a conversation</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#inside-the-project">Explore the code</a>
</p>

<a href="https://nihon-world.vercel.app/">
  <img src="docs/design/readme-home.jpg" width="100%" alt="NihonWorld dashboard with a sunset over Mount Fuji and three lesson paths for Hiragana, Katakana and Kanji">
</a>

NihonWorld helps English-speaking beginners use what they learn. Recognise 駅 (*eki*, station) on a study card, listen for it at a bus stop, then restore the missing え in a village quest. Your daily plan brings back the questions you missed and suggests what to study next.

**Start as a guest** with [Hiragana vowels](https://nihon-world.vercel.app/). On a phone, use **Learn** for your daily plan, **Village** for quests and **Tools** for practice and exams. Sign in to continue on another device.

## What you can study

| Path | What you’ll do |
| --- | --- |
| **あ Hiragana · ア Katakana** | Follow stroke order, listen to kana, then practise recall with typing, matching and flashcards. Learn how marks change sounds, as in は → ば → ぱ. |
| **山 Kanji** | Study **300 characters in 75 lessons** with memory cues, readings and example sentences. Compare 山 (*yama*, mountain) with 火山 (*kazan*, volcano). |
| **Grammar and vocabulary** | Work through **24 grammar lessons** across N5 and N4. Look up unfamiliar words and practise using them in context. |
| **Reading** | Read **12 illustrated stories and dialogues**. Toggle furigana and English, check the glossary and answer four questions per reading. |
| **Listening** | Hear **12 recorded conversations** at three speeds. Answer three questions per scene, replay the clue and check the bilingual transcript. |
| **Study Library** | Open five N5 chapters with PDF notes and slides, plus a [kanji handbook](apps/web/public/materials/kanji-handbook.pdf). Try [Chapter 1 notes](apps/web/public/materials/n5-01.pdf) or [download the slides](https://nihon-world.vercel.app/materials/n5-01.pptx). |

<p align="center">
  <img src="docs/design/readme-kanji.jpg" width="31%" alt="Mobile kanji lesson showing the three peaks of 山 as a memory cue, readings and an example sentence">
  &nbsp;
  <img src="docs/design/readme-reading.jpg" width="31%" alt="Breakfast for two, a Japanese story with furigana, line playback and optional translation">
  &nbsp;
  <img src="docs/design/readme-mock.jpg" width="31%" alt="Mobile mock exam centre with short and full-length options for N5 and N4">
</p>

## Try a conversation

[Listen to the bus stop recording](https://nihon-world.vercel.app/audio/ja/listening/bus.wav) before opening the answer. A traveller wants to reach the station. **Which bus should they take, and when does it arrive?**

<details>
<summary><strong>Reveal the answer and the two clues</strong></summary>

Take the **next bus at 9:30**.

| What the driver says | What to listen for |
| --- | --- |
| 駅に行くなら、次のバスに乗ってください。 | “If you’re going to the station, please take the next bus.” 次の (*tsugi no*) means “next.” |
| 九時半に来ますよ。 | “It comes at half past nine.” 半 (*han*) adds half an hour to 九時 (*kuji*, nine o’clock). |

Find this scene under **Listening → N5 → At the bus stop**. Signed-in learners can review missed details separately while keeping their best full-quiz score.

</details>

<details>
<summary><strong>New to Japanese? Start with the five vowels</strong></summary>

Read from left to right. Say *a, i, u, e, o* as you trace each character.

<img src="docs/design/vowel-study.svg" width="760" alt="Numbered strokes for あ, い, う, え and お">

Try reading **あお**. Put *a* and *o* together to get *ao*, the Japanese word for blue.

<sub>Stroke paths adapted from KanjiVG by Ulrich Apel and contributors. <a href="docs/requirements/STROKE-CREDITS.md">Credits and CC BY-SA 3.0 license</a></sub>

</details>

## Explore the village

<p align="center">
  <img src="docs/design/village-walk.gif" width="640" alt="A learner walks through falling petals to meet the teacher outside the school">
</p>

Pass the Hiragana vowels lesson, then find the teacher in **School square**. The first quest asks you to restore missing kana on the noticeboard. Move with the arrow keys, WASD or the on-screen controls.

**Playing with friends?** Sign in and share your Player ID. You can meet other learners in the village, invite a friend to a Hiragana duel and compare scores after ten questions with ten seconds each.

## Prepare for the JLPT

Choose a timed practice paper, then use the answer explanations and **Mistake Notebook** to plan revision. The JLPT information centre also covers registration, exam centres and fees in India.

| Practice paper | Questions | Timed sections combined |
| --- | ---: | ---: |
| Short N5 or N4 | 30 | 25 min |
| Full-length N5 | 78 | 90 min |
| Full-length N4 | 94 | 115 min |

These are independent practice materials. N5 and N4 labels guide study. Mock exams report raw marks, which cannot predict an official JLPT scaled score or pass result.

## How progress works

- **Guests** can study immediately. Guest lessons are saved in the current browser. Listening scores last for the current visit.
- **Signed-in learners** can resume lessons, keep their avatar, streaks and badges, and sync progress across devices. You can preview and confirm an optional guest import. Your account name and avatar stay the same.
- **Listening revision** saves each confirmed answer. Open Listening or choose **Refresh progress** on another device. Missed questions return immediately, then successful reviews move them out by 1, 3, 7 and 14 days before a final check.
- **Ask Sensei** offers guided practice and explanations. Live AI replies are limited to a private, opt-in pilot. Core lessons, quizzes, quests and duels work without an AI provider.

## Run locally

Use **Node.js 24** and **npm 11**. You’ll need access to the repository to clone it.

```sh
git clone https://github.com/himanshuraj-study/NihonWorld.git
cd NihonWorld
npm ci
npm run dev
```

Open the local URL printed by Vite. Guest learning works without Supabase credentials. Use the same URL and browser profile to return to your guest progress.

<details>
<summary><strong>Enable accounts in a development environment</strong></summary>

1. Create a separate Supabase development project. Apply the [database migrations](supabase/migrations) in timestamp order.
2. Copy [apps/web/.env.example](apps/web/.env.example) to `apps/web/.env.local`. Fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` using the development project’s connection settings.
3. Enable email authentication and add your exact Vite URL to the allowed redirect URLs. Follow the [account setup guide](docs/architecture/AUTH-SETUP.md) for email confirmation, password recovery and sync checks.
4. Restart the dev server and use a test account.

Only use the browser publishable key in the web app. Keep service credentials and AI provider keys out of client configuration and Git.

</details>

## Inside the project

The same **React, TypeScript and Vite** app serves phone and desktop layouts. **Phaser** renders the village. **Supabase** handles authentication and PostgreSQL storage. **Vercel** serves the web build.

| Area | Start here |
| --- | --- |
| Interface and navigation | [App](apps/web/src/App.tsx) · [Learning Library](apps/web/src/LearningLibrary.tsx) · [Design system](docs/design/DESIGN-SYSTEM.md) |
| Curriculum | [Grammar](apps/web/src/grammar.ts) · [Reading](apps/web/src/stories.ts) · [Listening](apps/web/src/listening.ts) · [Mock papers](apps/web/src/mockPaper.ts) |
| Village and social play | [Phaser scene](apps/web/src/villageScene.ts) · [Players and invitations](apps/web/src/Players.tsx) |
| Progress and privacy | [Guest storage](apps/web/src/guestProgress.ts) · [Account progress](apps/web/src/accountProgress.ts) · [Listening sync](apps/web/src/listeningProgress.ts) · [Database migrations](supabase/migrations) |
| Sensei | [Server function](supabase/functions/sensei) · [Pilot design](docs/architecture/SENSEI-PILOT-DESIGN.md) |
| Delivery | [Tests](apps/web/tests) · [GitHub Actions](.github/workflows/ci.yml) · [Vercel configuration](vercel.json) |

### Development checks

Run these commands from the repository root. [Web checks](https://github.com/himanshuraj-study/NihonWorld/actions/workflows/ci.yml) run on pull requests and pushes to `main`.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check the web app with Oxlint |
| `npm test` | Run the automated tests |
| `npm run typecheck` | Check TypeScript without building the site |
| `npm run build` | Type-check and build the production site in `apps/web/dist` |
| `npm run preview` | Serve the production build locally |

Changes to the web app and database have separate release steps. Vercel builds the frontend. Apply any required Supabase migrations and deploy changed server functions separately.

[Product requirements](docs/requirements/PRD.md) · [Original roadmap](docs/ROADMAP.md) · [Engineering guide](AGENTS.md) · [Audio credits](docs/requirements/AUDIO-CREDITS.md) · [Stroke credits](docs/requirements/STROKE-CREDITS.md)

<p align="center"><a href="https://nihon-world.vercel.app/"><strong>Start learning Japanese →</strong></a></p>
