<p align="center">
  <img src="apps/web/public/dusk.png" width="100%" alt="Mount Fuji at sunset above a lakeside village framed by cherry blossoms">
</p>

<h1 align="center">🌸 NihonWorld</h1>

<p align="center">
  <strong>Learn Hiragana, one village quest at a time.</strong><br>
  46 basic kana · 10 lessons · 5 ways to practise
</p>

<p align="center">
  <a href="#first-lesson">Try a lesson</a> ·
  <a href="#noticeboard">Solve the quest</a> ·
  <a href="#play">Run locally</a> ·
  <a href="#journal">Project journal</a>
</p>

<a id="first-lesson"></a>

## ✍️ Your first five sounds

Watch the strokes, then trace each character with your finger. Say **a · i · u · e · o** as you go.

<p align="center">
  <img src="docs/design/vowel-study.svg" width="760" alt="Stroke order for あ (a), い (i), う (u), え (e) and お (o)">
</p>

<details>
<summary><strong>Can you read いぬ?</strong> Click to check your answer.</summary>

**いぬ · inu · dog** 🐕

You already know the first sound, **い** (*i*). Add **ぬ** (*nu*) from the N-row and you have your first word.

</details>

<sub>Stroke paths adapted from KanjiVG by Ulrich Apel and contributors. [Credits and CC BY-SA 3.0 license](docs/requirements/STROKE-CREDITS.md)</sub>

<a id="noticeboard"></a>

## 🏮 The school noticeboard

Three characters have disappeared from the school noticeboard. The teacher in gold needs your help. Pick the missing **first** character in each word, then open the clue to check your answer.

<p align="center">
  <img src="docs/design/village-walk.gif" width="640" alt="A pink-clad learner walks through falling petals to meet the teacher outside the lantern-lit school">
  <br><sub>Animated preview using the village artwork and game sprites · <a href="apps/web/public/square.png">View the still courtyard</a></sub>
</p>

<details>
<summary>🌅 <strong>Morning</strong>　□さ　　Choose い, あ or え</summary>

**あ** → あさ (*asa*) means “morning.” The first sound is *a*.

</details>

<details>
<summary>🚉 <strong>Station</strong>　□き　　Choose え, お or う</summary>

**え** → えき (*eki*) means “station.” Listen for *e* at the start.

</details>

<details>
<summary>🌊 <strong>Sea</strong>　□み　　Choose お, い or う</summary>

**う** → うみ (*umi*) means “sea.” You’ve restored all three words!

</details>

**Earn 30 XP in the game.** Pass the vowels lesson, open **Village** and follow the path from the entrance with <kbd>↑</kbd> <kbd>↑</kbd> <kbd>→</kbd> <kbd>→</kbd>. Choose **Talk to teacher** to play the quest. The first completion earns the reward.

<a id="play"></a>

## 🎮 Run locally

From the repository root, use **Node.js 24** and **npm 11**.

```powershell
npm ci
npm run dev
```

Open the URL Vite prints and choose **Start learning**. Score at least **70%** to unlock the next lesson. Guest progress lives in this browser, so return to the same local URL to pick up where you left off.

<details>
<summary><strong>🎧 Learn by ear or follow the pen</strong></summary>

**Hear kana** plays a bundled [recording](docs/requirements/AUDIO-CREDITS.md). **Hear word** uses a Japanese voice when your browser provides one. Choose **Stroke order** to replay the drawing or inspect individual strokes. Use **Hide Romaji** to practise reading unaided.

</details>

<details>
<summary><strong>🎴 Pick a practice mode</strong></summary>

After your first lesson, open **Practice**. Each round draws up to ten kana from lessons you’ve passed.

| Mode | Challenge |
| --- | --- |
| Mixed practice | Choose the reading and revisit missed kana. |
| Flashcards | Reveal the answer and rate it Forgot, Hard, Good or Easy. |
| Typing | Type the Romaji chart label from memory. |
| Listening | Hear a recording and identify the sound. |
| Matching | Pair kana with their readings. Correct pairs stay locked. |

Check **Review focus** for recent misses. Scheduled reviews use intervals of 1, 3, 7 and 14 days. Mastery draws on recognition, typing and listening across multiple days.

</details>

<details>
<summary><strong>👘 Customize your character and explore</strong></summary>

Open the profile menu, pick a hairstyle and outfit color, then choose **Save settings**. You can also set a study target of 5, 10, 15 or 30 minutes, choose your Romaji preference and enable lesson audio.

Focus the map and use the arrow keys, WASD or the on-screen direction pad. Press <kbd>Enter</kbd> beside the teacher once the quest is unlocked.

</details>

<a id="journal"></a>

## 📖 Project journal

**Playable now** · The guest prototype covers basic Hiragana from あ through ん, personalized practice, local progress, streaks, badges and the school square.

**Planned** · Accounts, progress sync, Katakana and starter vocabulary. Kanji and JLPT N5–N1 are reserved for later releases. The development budget target is ₹0. Hosting, AI and multiplayer costs still need verification.

<details>
<summary><strong>🗺️ Explore the roadmap, design studies and engineering notes</strong></summary>

Open the HTML studies locally to interact with them.

| Document | What to review |
| --- | --- |
| [Product requirements](docs/requirements/PRD.md) | MVP scope, proposed acceptance criteria and open questions |
| [Sitemap](docs/design/SITEMAP.md) | Page hierarchy, navigation and guest access |
| [Learner journeys](docs/design/USER-JOURNEYS.md) | First visit, lessons, revision, quests and multiplayer recovery |
| [Visual identity study](docs/design/IDENTITY.html) | Open locally to compare three dark themes, kana cards, original illustrations and village palettes |
| [Selected visual identity](docs/design/VISUAL-IDENTITY.md) | Plum & Sakura palette, typography and illustration direction |
| [Clickable wireframes](docs/design/WIREFRAMES.html) | Desktop and mobile layouts for the main learner journeys |
| [Plum & Sakura mockups](docs/design/MOCKUPS.html) | Styled desktop and mobile previews of the five main destinations |
| [Responsive design system](docs/design/DESIGN-SYSTEM.md) | Shared tokens, responsive layouts and component states |
| [Technical architecture](docs/architecture/ARCHITECTURE.md) | Proposed stack, data model, API contracts and delivery checks |
| [Development roadmap](docs/ROADMAP.md) | Phase order, deliverables and release checks |
| [Engineering instructions](AGENTS.md) | How to plan, implement, verify and review changes |

</details>

<details>
<summary><strong>🛠️ Developer checks and GitHub Desktop workflow</strong></summary>

The web app uses React, TypeScript and Vite. Phaser renders the village.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Check code quality |
| `npm test` | Run the automated tests |
| `npm run typecheck` | Check TypeScript |
| `npm run build` | Build the production bundle in `apps/web/dist` |
| `npm run preview` | Serve the production build locally |

In GitHub Desktop, select **NihonWorld → Changes** and review each file before committing. From PowerShell, use `git status --short --untracked-files=all` to list pending files. Keep credentials and local environment files out of commits.

</details>

<p align="center"><a href="#first-lesson">↑ Back to the vowels</a></p>
