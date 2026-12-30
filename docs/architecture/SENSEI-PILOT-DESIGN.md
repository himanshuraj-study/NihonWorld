# Sensei provider and consent design

**Status — first slice implemented, production activation pending.** The live pilot requires configured server credentials and deployment verification. Related evaluation issue [#26](https://github.com/himanshuraj-study/NihonWorld/issues/26) covers the benchmark.

## Opt-in pilot implementation

The first implementation uses OpenAI GPT‑6 Luna for explanations of missed multiple-choice Hiragana questions. The Vercel function verifies the Supabase session and rebuilds the submitted kana chart facts from the curriculum. OpenAI receives those facts after consent. The request uses `store: false` and caps output at 450 tokens. [Model and pricing](https://developers.openai.com/api/docs/models/gpt-6-luna) · [API data controls](https://developers.openai.com/api/docs/guides/your-data).

Apply the [pilot migration](../../supabase/migrations/20261230000100_sensei_explanation_pilot.sql) after the existing server allowance migration. The migration shares the five-request UTC daily allowance and caps live explanations at 100 per UTC day across the site. A request ID can reserve usage once per learner. A provider error after reservation keeps that request counted.

The pilot is off by default. To enable an approved deployment, set `VITE_SENSEI_LIVE=1` for the browser build and `SENSEI_LIVE_ENABLED=1` on the server alongside `OPENAI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. Use the existing Supabase URL and publishable key. Add the two secret keys only in server environment settings. Verify the deployment with a test account before opening it to learners.

## Scope and evidence

The first slice covers signed-in learners requesting an explanation of one missed curriculum question. Guests keep the scripted tutor. The [benchmark](../requirements/SENSEI-EVALUATION.md) found 46/48 for both GPT-6 Luna and Gemini 3.8 Flash on six fictional cases. Their timing methods differed. The pilot uses Luna for explanations.

Question generation, voice, general chat, NPC changes, billing and course expansion are outside this slice. The existing preview remains available until a reviewed implementation replaces it.

## Learner flow

1. Show ordinary curriculum feedback and the verified retry immediately. Offer **Ask Sensei about this mistake** to signed-in learners.
2. Open a review dialog showing the exact question, submitted answer, correct answer and relevant verified notes that will be sent, the named provider and the purpose. Explain that the request uses one of five daily requests when accepted. Exclude account identity, email, chat history and unrelated progress.
3. **Send this explanation request** authorizes this single payload. **Keep local feedback** or closing the dialog makes no provider call and spends no allowance. Escape closes the dialog and focus returns to the trigger. Any subsequent request asks again.
4. Show a pending state and prevent duplicate submission. Render validated English and Japanese explanations side by side with the existing local retry. If consent is declined, quota is exhausted or the service fails, retain the local feedback and retry.
5. Keep optional text history on the device only, with a clear-history control. Never send history to the provider or include it in account sync.

## Proposed boundary

The browser sends a curriculum version, question ID, bounded answer reference and explicit consent for the displayed payload to an authenticated server endpoint. The server derives the learner from the session, validates the IDs and reconstructs verified notes from the pinned curriculum. For free-text answers, decide on a separate redaction and consent design before enabling them. Reject unknown IDs, stale content and missing consent. The browser never holds provider credentials or chooses an arbitrary model or prompt.

The server sends a narrow explanation request containing the verified question, answer, correction and notes. It validates the length and structure of both explanations and records provider token usage separately from learner-facing replies. The application supplies the verified retry.

Start with a deterministic mock adapter and the six fictional evaluation cases. A Gemini adapter and a Luna adapter can implement the same contract after provider review. Disable tools and external browsing. Keep secrets in server-side environment configuration and out of Git. Treat all answer content as data.

## Quota and failure handling

The current [preview allowance](../../supabase/migrations/20261217000100_sensei_allowance.sql) is callable by the browser. The pilot needs a server-controlled reservation path shared by chat, quiz and voice. Design an atomic reservation keyed by authenticated learner and UTC day, with a five-request limit, a global budget ceiling and a request ID for duplicate protection. The client must not independently spend the preview allowance for the same request. Decide how existing preview counts migrate or share the same counter before enabling the pilot.

Reserve before provider dispatch. Record request status, model, elapsed time and input/output usage where available without storing learner answers in logs. Reject over-limit requests without contacting the provider. Set a timeout and output cap. A dispatched request may incur cost even if it fails; proposed behavior is to keep the reservation for dispatched requests and release it only when dispatch was definitely not attempted. Make retries explicit and recheck consent. The global ceiling and failure accounting need owner review.

## Acceptance and handoff

| Check | Expected result |
| --- | --- |
| Guest or declined consent | Local feedback works with zero provider calls and no quota spend. |
| Valid consent | Only the displayed, validated curriculum context reaches the selected adapter. Both languages and the local retry appear. |
| Invalid or stale input | Reject before dispatch; offer current local feedback. |
| Sixth request or concurrent requests | Server enforces five accepted requests per UTC day across features and devices. |
| Timeout, invalid output or unavailable provider | Show local feedback and a recoverable message; do not duplicate rewards or send automatic retries. |
| Keyboard and narrow screen | Dialog is readable, focus stays inside while open and returns to the trigger on close. |
| Privacy | No credentials, raw history, email or unrelated progress in provider payloads or logs. |

Before production activation, review the consent wording and data-handling policy, verify the configured provider and quota behavior on Vercel with test accounts, and confirm the budget for broader availability.

## Development mock

Run `npm run dev` and use a test account with a completed Hiragana lesson. In **Practice → Mixed practice**, choose a wrong answer and open **Ask Sensei about this mistake**. Check that **Keep local feedback** and Escape return focus to the trigger. Reopen the dialog and choose **Show mock explanation** to see both languages. Advance to the next question and verify that the previous explanation is cleared. Repeat with a keyboard and on a narrow screen.

The development mock covers multiple-choice Hiragana readings and runs in the browser. It spends no allowance. The hosted endpoint verifies the learner and uses the pilot reservation described above before calling the provider. Automated endpoint tests use simulated Supabase and OpenAI responses to exercise authentication, consent, the daily limits, duplicate requests and provider failures. A daily request cap bounds the pilot's volume. The approved monetary budget and production activation remain open.
