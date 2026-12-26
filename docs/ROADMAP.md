# Development roadmap

Draft for review · 14 December 2026

The local repository and private GitHub remote are configured. All 50 Step 6 questionnaire decisions are recorded in the PRD. Acceptance checks remain proposals. Repository setup began early. The application phases have not started. Each phase below has a proposed completion check.

| Phase | Work | Ready to move on when |
| --- | --- | --- |
| 1 | Product planning | Review [requirements](requirements/PRD.md), user stories, exclusions, acceptance checks, risks and open decisions with the owner. |
| 2 | UI and UX | Review sitemap, guest and account flows, wireframes, high-fidelity screens and responsive design system. Review dark stationery screens, lesson resume, audio preferences, guest import consent, reminders and mobile village controls alongside error states. |
| 3 | Technical design | Approve stack, architecture, entity relationships, content schema, API contracts and React–Phaser interaction if selected. |
| 4 | Repository setup | Review initial files before the first commit and push. After implementation approval, verify scaffolding, linting, formatting and CI. |
| 5 | Frontend foundation | Walk through landing, navigation, dashboard, mock accounts, guest profile and disabled courses on desktop and mobile (A01–A04). |
| 6 | Learning engine | Verify both scripts, audio, stroke order, 100 words and placement (L01–L06). Test sequential unlocks at 70%, unlimited retries with explanations, Romaji fading and toggle, and learner-selected daily goals. |
| 7 | Practice engine | Test all six modes, 10-question mixed sessions, immediate explanations, same-session repeats, four flashcard ratings and fixed 1, 3, 7 and 14 day intervals (P01–P06). |
| 8 | Backend and data | Verify progress and attempt persistence, learner isolation, mistake summaries and due reviews across sessions (A02–A04, P06). |
| 9 | Gamification | Verify recognition, typing and listening across days and loss of mastery after two consecutive review errors. Test XP eligibility, increasing thresholds, device-local streaks, earned freezes, daily quests and badges (G01–G04). |
| 10 | AI Sensei | Use the [answer-feedback evaluation](requirements/SENSEI-EVALUATION.md) to compare cost and quality before provider selection. Test mocks, scripted guests, bilingual output, local history, consent, voice transcripts, generation, five-request daily test limits and fallbacks (I01–I03). |
| 11 | Virtual world | Prototype movement and collision with placeholders before original art. Test area unlocks, avatar colors, achievement cosmetics, NPC memory, Sensei-only AI dialogue and quest rewards (W01–W03). |
| 12 | Multiplayer | Test shared village presence, friends-only invitations, 10 questions at 10 seconds each, correct-answer time tiebreaks and 30-second reconnect expiry without XP on two devices (W04). |
| 13 | Production readiness | Pass the release checks below before public deployment. |
| 14 | Future expansion | Revisit deferred courses, commercial features and world expansion only after separate scope approval. |

## Technical options for phase 3

The proposed stack uses React, TypeScript, Vite, Tailwind CSS and React Router for the web app, Phaser and Tiled for the village, Node.js and Express for the API, and PostgreSQL through Supabase for persistence. Compare Supabase Realtime with Socket.IO for shared presence and duels. Evaluate AI providers behind a replaceable server interface. Verify compatibility, service limits and costs before choosing providers.

Consider a monorepo with `apps/web`, `apps/api`, `packages/shared`, `content` and `database`. Create directories as work requires them. Keep learning state in shared services so village interactions and lessons produce consistent results.

## Review and release checks

- For each issue, link acceptance criteria to tests, inspect the diff, update documentation and review before merging. Follow [engineering instructions](../AGENTS.md).
- Run unit, component, API and end-to-end checks throughout. Test across browsers and devices, including keyboard access, mobile controls and multiplayer. Record accessibility and Lighthouse results against agreed targets.
- Before public deployment, replace mock authentication, verify data policies and server validation, protect secrets, enforce rate limits and test error recovery. Confirm monitoring, backup restoration and deployment rollback.
- Audit Japanese content and asset licenses. Check current hosting, AI and realtime limits against expected usage. Record cost risks and fallback plans before release.
