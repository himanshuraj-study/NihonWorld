# NihonWorld

Learn Japanese by virtually living in Japan. NihonWorld is a planned responsive web app for English-speaking learners. Short lessons introduce kana and everyday words. Practice and quests in an original 2D village let learners use what they remember.

For example, a learner could study the five Hiragana vowels, recognize them by sound, then help a shopkeeper restore a missing character on a sign. A missed answer would become a candidate for review.

## Project status

The 50 product decisions are recorded. The sitemap and learner journeys are ready for review, and Plum & Sakura is the selected visual direction.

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

The first release covers Hiragana, Katakana and introductory vocabulary. Kanji and JLPT N5–N1 will appear as Coming Soon. Development targets ₹0. Hosting, AI and multiplayer costs need verification before use.

## Local development

Use Node.js 24 and npm 11 from the repository root.

```powershell
npm ci
npm run dev
```

Open the local URL Vite prints. Choose **Continue as guest** to start the 46 basic Hiragana. Pass each assessment to unlock the next lesson. The course ends with わ, を and ん. The browser saves the best score and completion status independently for each lesson.

**Hear kana** plays one utterance from the bundled [kana recordings](docs/requirements/AUDIO-CREDITS.md). **Hear word** uses a Japanese voice exposed by the browser when available. Playback starts on request.

Choose **Stroke order** to watch a kana being drawn or inspect each numbered stroke. [Stroke data credits](docs/requirements/STROKE-CREDITS.md)

After passing a lesson, choose **Mixed Hiragana practice** for up to 10 recognition questions from completed lessons. Missed kana return once in a correction round, with a separate score. Completed sessions are saved in the current browser. The latest first-try misses appear in **Review focus** and are prioritized in the next session.

Choose **Enter village** to explore the school and square. Use arrow keys or WASD with the map focused, or use the direction buttons. After passing the vowels lesson, walk up to the schoolteacher and choose **Talk to teacher** to restore three missing kana on the school noticeboard. The first completion saves a 30 XP quest reward in the current browser.

Run `npm run lint` to lint the workspace, `npm test` to check assessment scoring, `npm run typecheck` to check TypeScript and `npm run build` to produce the production bundle in `apps/web/dist`.

## Reviewing changes

In GitHub Desktop, select NihonWorld and open **Changes**. Review each file before committing. In PowerShell, run `git status --short --untracked-files=all` from the project root to list pending files. Never include credentials or local environment files.
