import { handle } from './handler.ts'

Deno.serve(request => handle(request, {
  base: Deno.env.get('SUPABASE_URL'),
  anon: Deno.env.get('SUPABASE_ANON_KEY'),
  pilot: Deno.env.get('SENSEI_PILOT_USER_ID'),
  key: Deno.env.get('GEMINI_API_KEY'),
}))
