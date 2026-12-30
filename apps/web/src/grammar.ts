import { passMark } from './vowels.ts'

type Question = { prompt: string; choices: string[]; correct: number; why: string }
type Lesson = {
  id: string; mark: string; title: string; pattern: string; explanation: string
  examples: [string, string, string][]
  build: string[]; meaning: string; quiz: Question[]
}

function q(prompt: string, choices: string[], correct: number, why: string): Question {
  return { prompt, choices, correct, why }
}

export const grammar: Lesson[] = [
  {
    id: 'topic', mark: 'は', title: 'Introduce a topic', pattern: 'A は B です。',
    explanation: 'Put the topic before は. Read this particle as “wa”. Finish with a noun and です to politely say what someone or something is.',
    examples: [['私は学生です。', 'Watashi wa gakusei desu.', 'I’m a student.'], ['これは本です。', 'Kore wa hon desu.', 'This is a book.']],
    build: ['私', 'は', '先生', 'です'], meaning: 'I’m a teacher.',
    quiz: [
      q('How do you pronounce the topic particle は?', ['ha', 'wa', 'o'], 1, 'The letter は sounds like wa when it marks the topic.'),
      q('I’m a student. 私＿学生です。', ['を', 'か', 'は'], 2, '私は introduces you as the topic.'),
      q('Which ending makes this polite? これは本＿。', ['です', 'は', 'を'], 0, 'です follows the noun 本.'),
      q('これは水です。', ['This is a book.', 'This is water.', 'Is this water?'], 1, '水 means water. This is a statement.'),
    ],
  },
  {
    id: 'question', mark: 'か', title: 'Ask a question', pattern: 'A は B ですか。',
    explanation: 'Add か after です to turn a polite statement into a question. Keep the word order. If the topic is obvious, you can leave it out.',
    examples: [['学生ですか。', 'Gakusei desu ka.', 'Are you a student?'], ['これは何ですか。', 'Kore wa nan desu ka.', 'What is this?']],
    build: ['これ', 'は', '本', 'です', 'か'], meaning: 'Is this a book?',
    quiz: [
      q('Are you a teacher? 先生です＿。', ['か', 'を', 'は'], 0, 'The question particle goes after です.'),
      q('Which asks “Is this water?”', ['これは水です。', 'これは水ですか。', '水はこれです。'], 1, 'Keep the statement and add か.'),
      q('How do you answer 学生ですか。 with “Yes, I am”?', ['いいえ。', '学生ですか。', 'はい、学生です。'], 2, 'はい means yes. Finish your answer with です.'),
      q('これは何ですか。', ['What is this?', 'Who is this?', 'Where is this?'], 0, '何 means what and is read nan before です.'),
    ],
  },
  {
    id: 'possession', mark: 'の', title: 'Connect two nouns', pattern: 'A の B',
    explanation: 'Put the owner or category first and the main noun last. の connects them. 私の本 is my book, while 日本語の本 is a Japanese-language book.',
    examples: [['これは私の本です。', 'Kore wa watashi no hon desu.', 'This is my book.'], ['日本語の先生です。', 'Nihongo no sensei desu.', 'A Japanese-language teacher.']],
    build: ['これ', 'は', '私', 'の', 'かばん', 'です'], meaning: 'This is my bag.',
    quiz: [
      q('My book · 私＿本', ['で', 'を', 'の'], 2, 'The owner 私 comes before の.'),
      q('先生のかばん', ['The teacher’s bag', 'My teacher', 'My bag'], 0, 'かばん is the main noun. It belongs to the teacher.'),
      q('Which means “a Japanese-language book”?', ['本の日本語', '日本語の本', '日本語は本です'], 1, 'The category 日本語 comes before 本.'),
      q('Whose book? だれ＿本ですか。', ['を', 'か', 'の'], 2, 'だれ means who. だれの asks whose.'),
    ],
  },
  {
    id: 'object', mark: 'を', title: 'Say what you do', pattern: 'Object を verb',
    explanation: 'Put を after the thing affected by the action. Read it as “o”. A polite verb such as 食べます (eat) or 飲みます (drink) comes at the end.',
    examples: [['水を飲みます。', 'Mizu o nomimasu.', 'I drink water.'], ['本を読みます。', 'Hon o yomimasu.', 'I read a book.']],
    build: ['パン', 'を', '食べます'], meaning: 'I eat bread.',
    quiz: [
      q('I drink tea. お茶＿飲みます。', ['か', 'を', 'で'], 1, 'お茶 is the thing you drink.'),
      q('What is the object in 本を読みます。?', ['本', 'を', '読みます'], 0, 'The word before を is the object.'),
      q('パンを食べます。', ['I buy bread.', 'I drink water.', 'I eat bread.'], 2, 'パン means bread and 食べます means eat.'),
      q('How does を usually sound as a particle?', ['wa', 'o', 'e'], 1, 'Write を, but pronounce it o.'),
    ],
  },
  {
    id: 'place', mark: 'で', title: 'Describe where you act', pattern: 'Place で object を verb',
    explanation: 'Use で after the place where an action happens. The thing you read, eat or drink still takes を. For a destination with 行きます (go), use に or へ instead.',
    examples: [['家で本を読みます。', 'Ie de hon o yomimasu.', 'I read a book at home.'], ['学校で勉強します。', 'Gakkō de benkyō shimasu.', 'I study at school.']],
    build: ['カフェ', 'で', 'お茶', 'を', '飲みます'], meaning: 'I drink tea at a café. Start with the place.',
    quiz: [
      q('I study at school. 学校＿勉強します。', ['へ', 'を', 'で'], 2, 'School is where the studying happens.'),
      q('家でパンを食べます。 Where do I eat?', ['学校', '家', 'カフェ'], 1, '家 means home. Look just before で.'),
      q('I read a book at home. 家で本＿読みます。', ['を', 'で', 'の'], 0, '家で marks the place. 本を marks the object.'),
      q('Which means “I go to school”?', ['学校で勉強します。', '学校に行きます。', '家で読みます。'], 1, '学校に marks the destination of 行きます.'),
    ],
  },
  {
    id: 'time', mark: 'に', title: 'Tell someone when', pattern: 'Time に verb',
    explanation: 'Use に after a specific clock time to say when something happens. With relative words like 今日 (today) and 明日 (tomorrow), usually leave に out.',
    examples: [['七時に起きます。', 'Shichiji ni okimasu.', 'I get up at seven.'], ['明日、勉強します。', 'Ashita, benkyō shimasu.', 'I’ll study tomorrow.']],
    build: ['八時', 'に', 'パン', 'を', '食べます'], meaning: 'I eat bread at eight. Start with the time.',
    quiz: [
      q('I get up at six. 六時＿起きます。', ['に', 'を', 'の'], 0, '六時 is a specific clock time.'),
      q('Which sounds natural for “I’ll study tomorrow”?', ['明日を勉強します。', '明日に勉強します。', '明日、勉強します。'], 2, '明日 usually needs no particle here.'),
      q('九時に本を読みます。 When do I read?', ['At seven', 'At nine', 'Tomorrow'], 1, '九時 means nine o’clock.'),
      q('At eight, I study at home. 八時＿家で勉強します。', ['で', 'か', 'に'], 2, '八時に tells you when. 家で tells you where.'),
    ],
  },
]

export type GrammarAttempt = { lesson: string; answers: string; activity_day: number }

export function grammarScore(row: GrammarAttempt) {
  const lesson = grammar.find(item => item.id === row.lesson)
  if (!lesson || typeof row.answers !== 'string' || !/^[012]{4}$/.test(row.answers)) return -1
  return lesson.quiz.filter((q, i) => q.correct === Number(row.answers[i])).length * 25
}

export function grammarPath(rows: GrammarAttempt[]) {
  const path: GrammarAttempt[] = []
  for (const lesson of grammar) {
    const best = rows.filter(row => row?.lesson === lesson.id && Number.isInteger(row.activity_day)
      && row.activity_day >= 0 && row.activity_day <= Math.floor(Date.now() / 86400000) + 1 && grammarScore(row) >= 0)
      .sort((a, b) => grammarScore(b) - grammarScore(a))[0]
    if (!best) break
    path.push(best)
    if (grammarScore(best) < passMark) break
  }
  return path
}

export function passedGrammar(rows: GrammarAttempt[]) {
  return grammarPath(rows).filter(row => grammarScore(row) >= passMark)
}
