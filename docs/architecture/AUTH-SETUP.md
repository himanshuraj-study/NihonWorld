# Email accounts for local development

1. In a Supabase project, enable the Email provider and leave email confirmation enabled.
2. Copy `apps/web/.env.example` to `apps/web/.env.local`. Set the HTTPS project URL and the browser publishable key from the project’s Connect dialog. Use the key that starts with `sb_publishable_`.
3. Add `http://127.0.0.1:5173/` to **Authentication → URL Configuration → Redirect URLs**, or use the exact address shown by Vite. Configure the Site URL to match the environment.
4. Restart `npm run dev`, open the guest menu and choose **Account**. Create an account and open the email link in the same browser profile. Sign out and back in to check the account.

Without both environment values, the guest menu offers demo accounts. Account sign-in and guest learning progress are separate. This setup does not sync or import learning records.

[Supabase password authentication](https://supabase.com/docs/guides/auth/passwords) · [Redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
