# Email accounts for local development

1. In a Supabase project, enable the Email provider and leave email confirmation enabled.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`. Set the HTTPS project URL and the browser publishable key from the project’s Connect dialog. Use the key that starts with `sb_publishable_`.
3. Add `http://127.0.0.1:5173/` to **Authentication → URL Configuration → Redirect URLs**, or use the exact address shown by Vite. Configure the Site URL to match the environment.
4. Restart `npm run dev`, open the guest menu and choose **Account**. Create an account and open the email link in the same browser profile. Sign out and back in to check the account.

Without both environment values, the guest menu offers demo accounts.

## Enable account lesson progress

Apply [the Hiragana progress migration](../../supabase/migrations/20261214000100_hiragana_progress.sql) to the configured development project. The account can read its own scores. Writes go through a function that checks the session and prerequisites, grades online attempts on the server, and keeps the higher score.

Open **Account** from the guest menu. If this browser has guest lessons, choose **Import guest lessons** to copy their scores, or **Not now** to continue without copying. Then select **Open account lessons**. Complete an assessment and sign in from a second browser to check that the next lesson and best score match. Guest practice history, streaks and village rewards stay on the original device.

Imported scores come from browser storage and are suitable for personal lesson progress only. Do not use them to award competitive rewards.

## Sensei preview

Apply the [allowance migration](../../supabase/migrations/20261217000100_sensei_allowance.sql) after the progress migration. Test with the same account in two browsers. Alternate chat replies, generated quizzes and explicit phrase checks. The fifth should succeed and the sixth should be blocked. Refocus the other window to refresh its counter. Guest samples, the free vowel quiz, retries, microphone capture and local summaries remain free.

The preview uses midnight UTC and counts explicit text comparisons provisionally. Only the account ID and action go to the allowance function. The database stores a daily count per account. Before connecting a paid provider, move request authorization into the provider backend and set global budgets and token limits.

[Supabase password authentication](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
