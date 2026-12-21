# Email accounts for local development

1. In a Supabase project, enable the Email provider and leave email confirmation enabled.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`. Set the HTTPS project URL and the browser publishable key from the project’s Connect dialog. Use the key that starts with `sb_publishable_`.
3. Add `http://127.0.0.1:5173/` to **Authentication → URL Configuration → Redirect URLs**, or use the exact address shown by Vite. Configure the Site URL to match the environment.
4. Restart `npm run dev`, open the guest menu and choose **Account**. Create an account and open the email link in the same browser profile. Sign out and back in to check the account.

Without both environment values, the guest menu offers demo accounts.

## Check password recovery

Open **Forgot password?** from the NihonWorld sign-in screen. Request a link and open the email in the same browser that requested it. Use the reset form, then sign in with the new password. Check that a stale link shows an error and that the old password fails after the reset. The hosted default mail service delivers only to Supabase organization team addresses. Use a dedicated test inbox when custom SMTP is available.

## Enable account lesson progress

Apply [the Hiragana progress migration](../../supabase/migrations/20261214000100_hiragana_progress.sql) to the configured development project. The account can read its own scores. Writes go through a function that checks the session and prerequisites, grades online attempts on the server, and keeps the higher score.

Sign in and choose **Open account lessons** to continue with existing account data. To copy guest learning activity, open **Import guest progress…** and confirm the import. It copies lesson scores, practice and completed quests along with their activity dates. Check that the account retains its display name and avatar. Edit those through the account profile.

Imported scores come from browser storage and are suitable for personal lesson progress only. Do not use them to award competitive rewards.

## Sensei preview

Apply the [allowance migration](../../supabase/migrations/20261217000100_sensei_allowance.sql) after the progress migration. Test with the same account in two browsers. Alternate chat replies, generated quizzes and explicit phrase checks. The fifth should succeed and the sixth should be blocked. Refocus the other window to refresh its counter. Guest samples, the free vowel quiz, retries, microphone capture and local summaries remain free.

The preview uses midnight UTC and counts explicit text comparisons provisionally. Only the account ID and action go to the allowance function. The database stores a daily count per account. Before connecting a paid provider, move request authorization into the provider backend and set global budgets and token limits.

[Supabase password authentication](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
