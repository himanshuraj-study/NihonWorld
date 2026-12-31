import type { CourseLevel } from './learningLibrary.ts'

export const official = {
  guide: 'https://www.jlpt.jp/reference/pdf/guide_2026.pdf',
  levels: 'https://www.jlpt.jp/e/about/levelsummary.html',
  timing: 'https://www.jlpt.jp/e/guideline/testsections.html',
  scores: 'https://www.jlpt.jp/e/guideline/results.html',
  report: 'https://www.jlpt.jp/guideline/pdf/understandingscorereport_2025.pdf',
  overseas: 'https://www.jlpt.jp/e/application/overseas_index.html',
  hosts: 'https://www.jlpt.jp/e/application/overseas_list.html',
  access: 'https://www.jlpt.jp/e/application/sta.html',
  questions: 'https://www.jlpt.jp/e/samples/forlearners.html',
  workbook: 'https://www.jlpt.jp/e/samples/sampleindex.html',
  faq: 'https://www.jlpt.jp/e/faq/',
}

export const levels = {
  N5: {
    target: 'Read a simple sign in kana and familiar kanji. Follow a slow exchange about a time or place.',
    minutes: [20, 40, 30], pass: 80,
    example: 'パンは一つ百円です。二つ買います。', prompt: 'How much will you pay?',
    answer: '¥200. 一つ (ひとつ) means one item. 二つ (ふたつ) tells you to double the ¥100 price.',
    drills: ['Read five shop labels without romaji. Say the price and quantity before checking.',
      'Build short sentences around は, を and に. Circle the verb and change it to the negative.',
      'Listen once for numbers. Write the time or price, replay and check long vowels.'],
  },
  N4: {
    target: 'Find details in short everyday texts and follow a conversation at a measured pace.',
    minutes: [25, 55, 35], pass: 90,
    example: '雨が降っているので、駅までバスで行きます。', prompt: 'Why take the bus?',
    answer: 'It’s raining. ので links the reason to the decision. まで marks the destination and で marks the means of transport.',
    drills: ['Pair dictionary forms with て, た and ない forms. Use each in a short request or plan.',
      'Read a message about a change of plan. Mark who does what, when and why.',
      'Listen to a short dialogue. Cross out the first proposal if the speakers change their minds.'],
  },
  N3: {
    target: 'Follow the main point of an everyday article and the relationships in a near-natural conversation.',
    minutes: [30, 70, 40], pass: 95,
    example: '資料はメールで送ったので、印刷する必要はありません。', prompt: 'What can you skip?',
    answer: 'Printing. 必要はありません removes the obligation. It still leaves you free to print a copy.',
    drills: ['Group new words by the verbs they occur with. Write one sentence per combination.',
      'Summarise each paragraph in five words and underline what それ refers to.',
      'Listen to a conversation at natural speed. Note the problem, the options and the final decision.'],
  },
  N2: {
    target: 'Compare viewpoints across articles and pick out the speaker’s intent in a report at natural speed.',
    minutes: [105, 50], pass: 90,
    example: '料金が安いからといって、必ずしも利用者が増えるわけではない。', prompt: 'Is growth guaranteed?',
    answer: 'No. 必ずしも…わけではない rejects a general rule. Low prices alone may fail to attract more users.',
    drills: ['Collect three near-synonyms and compare which nouns and registers fit each.',
      'Read two opinions on one proposal. Separate shared evidence from opposing conclusions.',
      'Listen to a news segment once. Distinguish reported facts from the speaker’s evaluation.'],
  },
  N1: {
    target: 'Interpret abstract arguments, shifts in tone and implied conclusions in complex writing and speech.',
    minutes: [110, 55], pass: 100,
    example: '趣旨には賛同するものの、実施には慎重にならざるを得ない。', prompt: 'What does the writer support?',
    answer: 'The underlying aim. ものの introduces a reservation, and ざるを得ない signals that caution is unavoidable during implementation.',
    drills: ['Read an editorial and rewrite its formal expressions in plain Japanese without losing nuance.',
      'Map a long essay into claim, concession and conclusion. Find evidence for the writer’s attitude.',
      'After one lecture excerpt, reconstruct the argument. Replay for hedges and implied objections.'],
  },
} as const

// All fees are historical host examples. Keep the session and inclusions alongside each figure.
const flat = (fee: number) => ({ N5: fee, N4: fee, N3: fee, N2: fee, N1: fee })
const jaltap = {
  region: 'Maharashtra', host: 'Japanese Language Teachers’ Association, Pune',
  url: 'https://jaltap.org.in/', period: 'July 2026',
  note: 'Includes the ₹15 payment charge. Check the city on the form before paying. Pune and Mumbai share a portal but have separate seat allocations.',
}
export const centres = [
  {
    city: 'New Delhi', region: 'Delhi', host: 'Mombusho Scholars Association of India',
    url: 'https://jlpt.mosai.org.in/frontend/web/index.php',
    notice: 'https://mosai.org.in/examination-and-contest/jlpt-december-2026',
    fees: { ...flat(2500), N4: 2200, N5: 2200 }, period: 'December 2026',
    note: 'Includes GST. MOSAI required a transaction number on the completed application. Save a copy after payment.',
  },
  {
    city: 'Bengaluru', region: 'Karnataka', host: 'Bangalore Nihongo Kyooshi-kai',
    url: 'https://jlpt.bnkindia.in/login', fees: flat(2500), period: 'December 2026',
    note: 'Includes GST. BNK used email verification and a printable test voucher. A level could close early once its seats filled.',
  },
  {
    city: 'Chennai', region: 'Tamil Nadu', host: 'ABK-AOTS DOSOKAI, Tamilnadu Centre',
    url: 'https://www.jlptchennaiindia.com/', period: 'December 2026',
    fees: { N5: 2207, N4: 2336, N3: 2499, N2: 2661, N1: 2791 },
    note: 'Includes GST. The payment gateway fee was extra. Check the Chennai portal for the latest document requirements.',
  },
  {
    city: 'Karur', region: 'Tamil Nadu', host: 'Japanese Language Teachers Association',
    url: 'https://www.jaltra.org/', period: 'Host page · Dec 2026 snapshot',
    fees: { N5: 2400, N4: 2500, N3: 2600, N2: 2700, N1: 2800 },
    note: 'Convenience fees were extra. Check the latest venue notice before travelling, as the host has posted venue changes before.',
  },
  {
    city: 'Kolkata', region: 'West Bengal', host: 'Indo-Japan Welfare and Cultural Association',
    url: 'https://www.ijwca.org/next3.htm',
    fees: flat(1500), period: 'December 2026',
    note: 'Exam fee only. The host used online tokens followed by paper forms and payment from 24 to 29 August 2026. Check all steps before planning a trip.',
  },
  { ...jaltap, city: 'Mumbai', fees: flat(2729), notice: 'https://jaltap.org.in/images/Announcement_JLPT_2026_July_Mumbai.pdf' },
  { ...jaltap, city: 'Pune', fees: flat(2375), notice: 'https://jaltap.org.in/images/Announcement_JLPT_2026_July_Pune.pdf' },
  {
    city: 'Santiniketan', region: 'West Bengal', host: 'Visva-Bharati · Department of Japanese',
    url: 'https://www.visvabharati.ac.in/home/japanese/', period: 'July 2026', julyOnly: true,
    notice: 'https://www.visvabharati.ac.in/home/wp-content/uploads/2026/03/DOC-20260313-WA0018.pdf',
    note: 'The notice did not specify a price. Registration ran from 16 to 19 March or until full, followed by confirmation, payment and in-person paperwork.',
  },
] satisfies { city: string; region: string; host: string; url: string; notice?: string; period: string; fees?: Record<CourseLevel, number>; note: string; julyOnly?: boolean }[]

export function scoreSections(level: CourseLevel) {
  const listening = { name: 'Listening', min: 19, max: 60 }
  return level === 'N4' || level === 'N5'
    ? [{ name: 'Language knowledge + reading', min: 38, max: 120 }, listening]
    : [{ name: 'Language knowledge', min: 19, max: 60 }, { name: 'Reading', min: 19, max: 60 }, listening]
}

export function evaluateScores(level: CourseLevel, entries: string[]) {
  const sections = scoreSections(level)
  const scores = entries.map(Number)
  if (entries.length !== sections.length || sections.some(({ max }, i) =>
    !/^\d+$/.test(entries[i]) || scores[i] > max)) return null

  const total = scores.reduce((a, b) => a + b, 0)
  const shortfalls = sections.flatMap(({ name, min }, i) =>
    scores[i] < min ? [name + ' needs ' + (min - scores[i]) + ' more'] : [])
  if (total < levels[level].pass) shortfalls.push('Total needs ' + (levels[level].pass - total) + ' more')
  const reference = {
    N5: 'A1', N4: 'A2', N3: total >= 104 ? 'B1' : 'A2',
    N2: total >= 112 ? 'B2' : 'B1', N1: total >= 142 ? 'C1' : 'B2',
  }
  return { total, shortfalls, cefr: shortfalls.length ? null : reference[level] }
}
