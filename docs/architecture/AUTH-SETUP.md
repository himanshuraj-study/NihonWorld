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

Email sign-in and page refresh open the account dashboard automatically. To copy guest learning activity, open **Settings → Account → Open account → Import guest progress…**, then review the preview and confirm. It copies lesson scores, practice and completed quests along with their activity dates. Check that the account retains its display name and avatar. Edit those through the account profile. Sign out to return to guest learning in the same browser.

Imported scores come from browser storage and are suitable for personal lesson progress only. Do not use them to award competitive rewards.

## Verify account sync before release

Apply the [account learning sync migration](../../supabase/migrations/20261220000100_account_learning_sync.sql) after the progress and Sensei allowance migrations. It adds storage for practice, activity dates and avatar settings. The app derives streaks and badges from saved activity.

Use a test account on a desktop and a physical phone that can both reach the development deployment. For email callbacks, use a URL reachable from the device and add it to Supabase’s redirect allowlist. A desktop loopback address such as `127.0.0.1` points to the phone itself when opened there.

1. On desktop, pass the vowels assessment, record a practice session and save an avatar change. Record the lesson score, practice history, streak and earned badges.
2. Sign in with the same account on the phone. Verify that the account dashboard opens automatically, then open Profile. Verify the lesson score, practice history, streak, badges and avatar match. Check that the account and profile controls work on the smaller screen.
3. On the phone, request a password reset and open the email in the browser that requested it. Sign in with the new password and verify that the same progress and avatar still appear.
4. Open the guest import preview with local guest progress and cancel. Verify the account still shows the same score, activity and avatar.

The [account sync SQL test](../../supabase/tests/account_learning_sync.sql) checks duplicate practice writes and access across accounts. Run it after all migrations on a disposable development database with at least two test users. Record the device, browser and outcome for each manual check in the release pull request.

## Enable Player IDs

Apply the [Player ID migration](../../supabase/migrations/20261222000100_player_ids.sql) after account learning sync. Sign in and open **Find players** to receive an ID. Copy it and search for it from a second test account. Verify the result only shows the Player ID and learner display name. The [Player ID SQL test](../../supabase/tests/player_ids.sql) checks ID stability, exact lookup and permissions in a disposable database with two test users.

Apply the [eight-digit Player ID migration](../../supabase/migrations/20261222000200_short_player_ids.sql) before serving the short-ID interface. It preserves existing long IDs as lookup aliases. Run the [short-ID SQL test](../../supabase/tests/short_player_ids.sql) to check both formats and the signed-in access rules.

## Modified kana

Apply the [kana rhythm grading migration](../../supabase/migrations/20261228000200_kana_rhythm_progress.sql) after the small-kana migration when releasing the small-tsu and long-vowel lessons.

After the modified-kana grading migration, apply the [small-kana grading migration](../../supabase/migrations/20261228000100_yoon_progress.sql) before releasing the new small-kana lessons. Check that a Hiragana score and a partial Katakana quiz save and reload for a test account.

For the five modified-kana rows, apply the [grading migration](../../supabase/migrations/20261226000200_modified_kana_progress.sql) before publishing the updated web app. In a disposable development database, run the [modified-kana SQL checks](../../supabase/tests/modified_kana_progress.sql). Confirm a signed-in learner can finish a new Hiragana quiz and resume a partial Katakana quiz in a second browser.

## Sensei preview

Apply the [allowance migration](../../supabase/migrations/20261217000100_sensei_allowance.sql) after the progress migration. Test with the same account in two browsers. Alternate chat replies, generated quizzes and explicit phrase checks. The fifth should succeed and the sixth should be blocked. Refocus the other window to refresh its counter. Guest samples, the free vowel quiz, retries, microphone capture and local summaries remain free.

The preview uses midnight UTC and counts explicit text comparisons provisionally. The [server allowance migration](../../supabase/migrations/20261226000100_sensei_server_allowance.sql) adds a server-only reservation function that shares the existing per-account counter. A future provider endpoint must verify a signed-in learner's session and take the learner ID from that session. Reserve one request immediately before dispatch, using server credentials. The function returns zero for an accepted fifth request and minus one when the allowance is exhausted. Stop before dispatch on a denied reservation or database error. Count each live request only through this function.

Run the [server allowance SQL checks](../../supabase/tests/sensei_server_allowance.sql) in a disposable database before rollout. For the two-browser check, use the same test account and try two requests concurrently with one slot left. Exactly one should succeed. Global spending and token limits still need to be set before connecting a paid provider.

[Supabase password authentication](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
