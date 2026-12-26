# NihonWorld technical architecture

Step 9 · Draft for review · [Product requirements](../requirements/PRD.md) · [Design system](../design/DESIGN-SYSTEM.md)

## Proposed stack and ownership

| Layer | Proposal | Owns |
| --- | --- | --- |
| Web | React, TypeScript, Vite, React Router, CSS tokens | Navigation, keyboard-accessible UI, guest learning, practice and presentation |
| Game | Phaser in the Village route | Tile map, avatar movement, camera and interaction prompts |
| API | Node.js and Express | Member progress, scoring, reward validation, invitations, duel timing and AI requests |
| Persistence | PostgreSQL, with Supabase evaluated for hosting and identity | Account data, revision schedules, reward ledger and duel state |
| Realtime | Evaluate Supabase Realtime first | Online membership, movement updates and delivery of server duel events |
| AI | Mock adapter, then an evaluated provider | Bilingual explanations, validated question generation and voice interaction |

Use CSS tokens and ordinary component styles for the first slice. Tailwind remains an option if recurring styling work warrants it. Phaser publishes a React, Vite and TypeScript starter, which can inform the integration and lifecycle. [Phaser project templates](https://phaser.io/oss/docs/phaser/getting-started/project-templates)

```mermaid
flowchart LR
  UI[React learning and social UI] --> Store[Guest storage]
  UI <-->|Typed interaction events| Game[Phaser village]
  UI -->|HTTPS commands and reads| API[Express application API]
  API --> DB[(PostgreSQL)]
  API --> AI[AI provider adapter]
  UI <-->|Presence and state events| RT[Realtime channels]
  API --> RT
```

## Repository and content

Create directories as the corresponding slice begins. Use one npm workspace and lockfile.

| Path | Responsibility |
| --- | --- |
| `apps/web` | React UI, route features, guest storage and Phaser bridge |
| `apps/api` | API routes, authentication integration, application services and database queries |
| `packages/shared` | Runtime request schemas, types and pure learning rules shared by client and API |
| `content` | Reviewed curriculum, stable IDs, asset metadata and staged question definitions |
| `database` | Versioned migrations, policies and dev fixtures |

Version curriculum releases. A course has ordered units and lessons. Lessons reference kana, vocabulary, questions and prerequisite IDs. Content records carry locale, publication state and attribution where applicable. Kana entries reference readings, audio and stroke assets. Vocabulary entries include written form, reading, meaning and a lesson reference. A validation step should reject duplicate IDs, broken references, missing required assets and prerequisites that form cycles.

Generate separate delivery views for guest exercises and competitive questions. Guest grading can use bundled answers. Duel question pools and answer keys stay server-side, with only the active prompt and answer choices sent to participants. Persist the content version with attempts and active sessions.

## Data model and source of truth

| Records | Relationships and invariants |
| --- | --- |
| Profile, preferences, friendships | One profile per authenticated account. Normalize friend pairs so duplicates cannot be created. Keep public avatar fields separate from private preferences. |
| Lesson progress and attempts | Attempts reference the learner, content version and item. Keep completion separate from mastery. A lesson assessment at 70% or higher can unlock the next lesson. |
| Review schedule and review events | One active schedule per learner and item. Keep recall ratings and answer outcomes in history. Support the 1, 3, 7 and 14 day schedule with an injectable clock. |
| Reward ledger, streak days, achievements and quests | Give each award a unique learner and source key. Complete attempts, progress and earned rewards in one transaction when they arise from the same action. Track device-local date and timezone separately from server event time. |
| Village milestones | Store area unlocks and quest completion separately from temporary avatar position. NPC dialogue can use these milestones. |
| Duel invitations, matches, players, rounds and answers | Two accepted friends per match. One answer per player and round. Persist prompt version, deadlines, result and state sequence. |
| AI usage | Record feature, request status and usage totals under the configured quota window. Keep chat history on the device. |

Guest progress uses a versioned IndexedDB record behind the same progress interface the UI uses for members. Import requires consent. Use a stable import ID and a server transaction so retrying a failed response cannot duplicate progress. Recompute imported progression from valid content references. Treat guest history as learning data and exclude it from competitive scores and rewards tied to online play. Keep the local record available until the server confirms import.

## API contract sketch

Use JSON under `/api/v1`. Validate inputs at the boundary and derive the learner identity from the authenticated session. Return stable error codes for unauthorized actions, expired timers, invalid state and exhausted quota. Use idempotency keys for retryable mutations.

| Operation | Request and result |
| --- | --- |
| `GET /me/progress` | Return lesson progress, due reviews, goals, streak and rewards for the current learner. |
| `POST /me/imports` | Accept an import ID and versioned guest record after consent. Return the merged summary and import outcome. |
| `POST /lessons/:id/assessments`, `POST /placement-attempts` | Grade submitted item answers against the pinned content version. Return the result and any newly available starting lesson or sequential unlock. |
| `POST /practice/sessions` | Accept mode and optional lesson. Return a session ID and the first prompt. |
| `POST /practice/sessions/:id/answers` | Accept question ID and answer. Return grading, feedback and next prompt or summary. |
| `POST /friendships`, `POST /friendships/:id/respond` | Request friendship by exact ID or username, then accept or decline as recipient. |
| `POST /duel-invitations`, `POST /duel-invitations/:id/respond` | Enforce accepted friendship, recipient authorization and invitation expiry. Return match ID on acceptance. |
| `GET /duels/:id`, `POST /duels/:id/answers` | Return a participant-only snapshot or accept one answer for the current round. Include authoritative deadlines and the latest state sequence. |
| `POST /sensei/explanations`, `POST /sensei/practice`, `POST /sensei/voice` | Reserve quota before calling the provider. Accept a mistake reference only with per-request consent. Return structured output or a fallback status. |

## Village and multiplayer

React mounts the Phaser scene on Village entry and releases scene listeners when leaving. Phaser reports interactions such as an NPC ID through a typed event. React opens the corresponding quest and applies progress through guest storage or the member API. Phaser receives the new unlock and quest state. Returning to the scene restores the learner’s position. Keyboard and mobile controls share movement inputs. React manages dialog focus and pauses movement while the dialog is open.

Separate shared village membership from position updates. Evaluate Presence for join and leave events and a bounded Broadcast stream for movement. Check private channel permissions and profile visibility. Supabase documents that Presence is unsuitable for high-frequency updates and provides private-channel authorization for Presence and Broadcast. [Presence guide](https://supabase.com/docs/guides/realtime/presence) · [Realtime Authorization](https://supabase.com/docs/guides/realtime/authorization)

The duel lifecycle is invitation → accepted → active → completed or cancelled. The API opens ten rounds, each with a ten-second deadline. It grades accepted answers using server time and breaks ties by total time on correct answers. On disconnect, enter a reconnect state for up to 30 seconds. Resume from the authoritative snapshot, or cancel without XP for either player. Use increasing state sequence numbers to ignore stale events. A scheduled server process must settle expired matches even when both players leave. Measure end-to-end deadlines and reconnect behavior on two devices before choosing the production transport and host.

For member-only commands and snapshots, check match membership on the API even when channel access has already been granted. Broadcast state after its transaction commits. If delivery fails, clients recover through the snapshot endpoint and continue from its state sequence.

## AI and release checks

The [Sensei pilot design](SENSEI-PILOT-DESIGN.md) proposes the first explanation-only adapter and consent flow for review. The hosting and provider decisions remain open.

Use scripted guest responses. For members, reserve against the shared five-request daily test limit and a global ceiling before calling a provider. Compare bilingual quality, latency, recognized-text usefulness, privacy terms and expected cost before selection. Keep chat history outside account sync. Validate generated exercises against runtime schemas and offer approved content on timeout or invalid output.

| Delivery slice | Verification |
| --- | --- |
| First learning slice | Mock guest entry → one reviewed Hiragana lesson → answer feedback → progress restored after reload. Check keyboard navigation and narrow mobile layout. |
| Learning expansion | Content validation, 70% boundaries, progression after placement, repeated misses, review dates and mastery recovery with a controlled clock. |
| Member persistence | Session authorization, profile isolation, import retry, transaction rollback and duplicate rewards. |
| Village and duels | Verify route cleanup, movement controls, friend-only invites, deadline boundaries, reconnect, stale events and cancellation on two devices. |
| AI and public release | Verify consent, quota races, fallback behavior, identity, access controls, backup restoration and operational limits. |

Before scaffolding, confirm package compatibility against the actual local Node and npm versions. Before choosing hosted services, measure realtime capacity, determine how the host runs expiry jobs, and check allowances and costs against the ₹0 development target. Product details still open include the review schedule anchor, exact placement cutoff, whether a question pauses during reconnection and the result when both score and correct-answer time tie.
