type Config = { base?: string; anon?: string; pilot?: string; key?: string }
const headers = {
  'Access-Control-Allow-Origin': 'https://nihon-world.vercel.app',
  'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
}
const reply = (body: object, status = 200) => Response.json(body, { headers, status })
const unavailable = () => reply({ error: 'unavailable' }, 503)

export async function handle(request: Request, config: Config, send = fetch) {
  if (request.method === 'OPTIONS') return new Response(null, { headers })
  if (request.method !== 'POST') return reply({}, 405)
  const { base, anon, pilot, key } = config
  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) return reply({}, 401)
  if (!base || !anon || !pilot || !key) return reply({ enabled: false })
  try {
    const auth = { authorization, apikey: anon }
    const user = await send(base + '/auth/v1/user', {
      headers: auth, signal: AbortSignal.timeout(5000),
    })
    if (!user.ok) return reply({}, 401)
    const account = await user.json()
    if (account.id !== pilot || account.is_anonymous || !account.email_confirmed_at)
      return reply({ enabled: false })

    const body = await request.json().catch(() => null)
    if (body?.action === 'status') return reply({ enabled: true })
    if (body?.action !== 'ask' || body.consent !== true ||
        typeof body.question !== 'string' || !body.question.trim() || body.question.length > 500)
      return reply({}, 400)

    const contents = []
    if (body.previous !== undefined) {
      const turn = body.previous
      if (body.sharePrevious !== true ||
          typeof turn?.question !== 'string' || !turn.question.trim() || turn.question.length > 500 ||
          typeof turn.answer !== 'string' || !turn.answer.trim() || turn.answer.length > 4000)
        return reply({}, 400)
      contents.push({ role: 'user', parts: [{ text: turn.question }] },
        { role: 'model', parts: [{ text: turn.answer }] })
    }
    contents.push({ role: 'user', parts: [{ text: body.question.trim() }] })

    // Reserve once under the verified user's session before contacting Google.
    const reservation = await send(base + '/rest/v1/rpc/sensei_allowance', {
      method: 'POST', headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner: pilot, action: 'chat' }),
      signal: AbortSignal.timeout(5000),
    })
    if (!reservation.ok) return unavailable()
    const left = await reservation.json()
    if (left === -1) return reply({ error: 'limit' }, 429)
    if (!Number.isInteger(left) || left < 0 || left > 4) return unavailable()

    const result = await send('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent', {
      method: 'POST', signal: AbortSignal.timeout(20000),
      headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: 'Tutor adult beginners in Japanese only. Explain in concise English with a short Japanese example, kana reading and meaning. For practice, give one exercise and a hint. For corrections explain the mistake kindly. Refuse unrelated tasks. Never ask for personal details. Plain text under 120 words.' }] },
        contents,
        generationConfig: { maxOutputTokens: 1024, temperature: 0.3 },
      }),
    })
    if (!result.ok) return unavailable()
    const candidate = (await result.json()).candidates?.[0]
    const answer = candidate?.content?.parts?.find((part: { thought?: boolean; text?: string }) => !part.thought && part.text)?.text
    if (candidate?.finishReason !== 'STOP' || typeof answer !== 'string' || !answer.trim()) return unavailable()
    return reply({ answer: answer.trim() })
  } catch {
    return unavailable()
  }
}
