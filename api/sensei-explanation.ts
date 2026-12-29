import { createClient } from '@supabase/supabase-js'
import process from 'node:process'
import { curriculumExplanationContext, readSenseiExplanation, senseiCurriculumVersion, type ExplanationContext } from '../apps/web/src/senseiExplanation.ts'

const model = 'gpt-6-luna'
const requestIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function respond(body: object, status: number) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })
}

async function explain(context: ExplanationContext, key: string) {
  const result = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(12000),
    body: JSON.stringify({
      model, store: false, max_output_tokens: 450, reasoning: { effort: 'none' },
      instructions: 'You are Sensei, a beginner Japanese tutor. Explain the specific mistake using only the kana chart facts supplied. Give the same correction and reason in one or two short sentences in each language. Preserve the supplied kana and readings. Use simple, natural Japanese and English. The application supplies retry exercises.',
      input: JSON.stringify(context),
      text: { format: { type: 'json_schema', name: 'sensei_explanation', strict: true, schema: {
        type: 'object', properties: { english: { type: 'string' }, japanese: { type: 'string' } },
        required: ['english', 'japanese'], additionalProperties: false,
      } } },
    }),
  })
  if (!result.ok) return
  const data = await result.json() as {
    status?: string
    output?: { type?: string; content?: { type?: string; text?: string }[] }[]
    usage?: { input_tokens?: number; output_tokens?: number }
  }
  if (data.status !== 'completed' || !Array.isArray(data.output)) return
  const textParts = data.output.flatMap(item => item?.type === 'message' && Array.isArray(item.content) ? item.content : [])
    .filter(part => part?.type === 'output_text' && typeof part.text === 'string')
  const text = textParts.map(part => part.text).join('')
  console.info('Sensei explanation usage', {
    model, inputTokens: Number(data.usage?.input_tokens) || 0, outputTokens: Number(data.usage?.output_tokens) || 0,
  })
  if (text) return readSenseiExplanation(JSON.parse(text))
}

export async function POST(request: Request) {
  const token = request.headers.get('Authorization')?.match(/^Bearer ([^\s]+)$/i)?.[1]
  if (!token) return respond({ error: 'Sign in to ask Sensei.' }, 401)

  const url = process.env.VITE_SUPABASE_URL
  const publicKey = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const providerKey = process.env.OPENAI_API_KEY
  const unavailable = { error: 'Sensei is unavailable. You can keep using the practice feedback.' }
  if (process.env.SENSEI_LIVE_ENABLED !== '1' || !url || !publicKey || !serviceKey || !providerKey) {
    return respond(unavailable, 503)
  }

  let payload: unknown
  try {
    const body = await request.text()
    if (body.length > 1024) return respond({ error: 'Explanation request is too large.' }, 413)
    payload = JSON.parse(body)
  } catch {
    return respond({ error: 'Invalid explanation request.' }, 400)
  }
  if (!payload || typeof payload !== 'object' || Object.keys(payload).length !== 6) {
    return respond({ error: 'Invalid explanation request.' }, 400)
  }
  const { version, requestId, lessonId, kana, submitted, consent } = payload as Record<string, unknown>
  const context = typeof lessonId === 'string' && typeof kana === 'string' && typeof submitted === 'string'
    ? curriculumExplanationContext(lessonId, kana, submitted) : undefined
  if (version !== senseiCurriculumVersion || consent !== true || typeof requestId !== 'string' ||
    !requestIdPattern.test(requestId) || !context) {
    return respond({ error: 'Review a current practice mistake before requesting an explanation.' }, 400)
  }

  try {
    const options = { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
    const { data: { user }, error: authError } = await createClient(url, publicKey, options).auth.getUser(token)
    if (authError || !user) return respond({ error: 'Sign in again to ask Sensei.' }, 401)
    const { data: reservation, error: quotaError } = await createClient(url, serviceKey, options)
      .rpc('reserve_sensei_explanation', { learner_id: user.id, request_id: requestId })
    if (quotaError || typeof reservation !== 'number') return respond(unavailable, 503)
    if (reservation === -1) return respond({ error: 'You’ve used all five Sensei requests for today (UTC).' }, 429)
    if (reservation === -2) return respond({ error: 'This explanation request was already accepted.' }, 409)
    if (reservation === -3) return respond({ error: 'Sensei has reached the pilot’s daily limit.' }, 429)
    if (reservation < 0) return respond(unavailable, 503)
    const explanation = await explain(context, providerKey)
    return explanation ? respond(explanation, 200) : respond(unavailable, 502)
  } catch {
    return respond(unavailable, 503)
  }
}
