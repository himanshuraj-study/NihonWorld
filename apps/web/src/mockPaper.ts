import { dialogues } from './listening.ts'
import { fullN4, fullN5 } from './fullPapers.ts'
import { levels } from './jlpt.ts'

export type Level = 'N5' | 'N4'
export const skills = ['Vocabulary', 'Grammar', 'Reading', 'Listening'] as const
export type Skill = typeof skills[number]
export type Item = {
  skill: Skill
  prompt: string
  options: string[]
  answer: number
  why: string
  passage?: string
  recording?: string
}
type Row = [string, string, number, string]
function items(skill: Skill, rows: Row[], passage?: string, recording?: string): Item[] {
  return rows.map(([prompt, choices, answer, why]) =>
    ({ skill, prompt, options: choices.split('|'), answer, why, passage, recording }))
}
function audio(id: string, rows: Row[]) {
  const dialogue = dialogues.find(d => d.id === id)!
  return items('Listening', rows, dialogue.lines.map(l => l[0]).join(' '), id)
}
const n5 = [
  ...items('Vocabulary', [
    ['学校 → ？','がくこう|がっこう|がっこ|かっこう',1,'The small っ holds the k sound. The final う lengthens the o in こう.'],
    ['水 → ？','みず|みせ|みち|みぎ',0,'水 is みず (water). みせ is a shop and みち is a road.'],
    ['きょうは とても（　）です。ゆきが ふっています。','あつい|たかい|さむい|ながい',2,'Snow is falling, so さむい (cold weather) fits. あつい means hot.'],
    ['でんしゃ → ？','電車|自転車|車|電話',0,'電車 is a train. 自転車 is a bicycle and 電話 is a telephone.'],
    ['日曜日 → ？','げつようび|かようび|どようび|にちようび',3,'Sunday starts with 日 (にち). Saturday starts with 土 (ど).'],
    ['パンを（　）。','のみます|たべます|ききます|ねます',1,'食べます means eat. 飲みます is for drinks.'],
    ['八時半 → ？','はちじはん|はちじばん|はちじふん|しちじはん',0,'八時 is eight o’clock. 半 adds thirty minutes.'],
    ['「小さい」の はんたいは？','すくない|ひくい|おおきい|ふるい',2,'大きい means big, the opposite of small. 少ない describes a small quantity.'],
    ['いぬは いすの（　）に います。 The dog is under the chair.','うえ|なか|まえ|した',3,'下 (した) is below. 上 (うえ) means above.'],
    ['ほんを よみます。ほん → ？','木|本|休|体',1,'本 means book. Look for the short line across the trunk of 木.'],
  ]),
  ...items('Grammar', [
    ['わたし（　）学生です。','を|で|は|に',2,'は marks the topic, the person being described.'],
    ['毎朝 七時（　）起きます。','に|を|で|が',0,'に marks a specific clock time. 毎朝 alone needs no time particle.'],
    ['図書館（　）本を読みます。','へ|に|を|で',3,'で marks the location of an action. Reading happens in the library.'],
    ['きのう 映画を（　）。','見ます|見ました|見るです|見て',1,'Yesterday calls for the polite past form 見ました.'],
    ['これは 兄（　）かばんです。','と|を|の|で',2,'の connects the owner 兄 to the thing owned, かばん.'],
    ['へやに ねこが（　）。','います|あります|です|します',0,'Use います for animals and people. あります is for objects.'],
    ['このケーキは（　）ないです。','おいしい|おいしで|おいしかった|おいしく',3,'Replace the final い of an i-adjective with く before ない.'],
    ['ここに 名前を（　）ください。','書き|書いて|書く|書いた',1,'A polite request uses the て form. 書く becomes 書いて.'],
  ]),
  ...items('Reading', [
    ['何曜日に 行きますか。','金曜日|土曜日|日曜日|月曜日',1,'土曜日 names Saturday at the beginning of the invitation.'],
    ['どこで 会いますか。','駅の前|店の中|学校|公園',0,'駅の前で marks the meeting point. The park is the destination.'],
    ['何を 持っていきますか。','パン|本|水|かさ',2,'水を持ってきてください asks the reader to bring water.'],
  ],'土曜日に 公園へ 行きましょう。午前十時に 駅の前で 会いましょう。水を 持ってきてください。パンは わたしが 買います。'),
  ...items('Reading', [
    ['月曜日に お店は 開いていますか。','午前だけ|午後だけ|一日中|休みです',3,'月曜日は休み means the shop closes on Mondays.'],
    ['日曜日は 何時までですか。','午後六時|午後四時|午後五時|午前九時',1,'日曜日だけ introduces a Sunday exception. まで marks closing time.'],
    ['火曜日の 午後五時に パンを 買えますか。','はい|月曜日だけ|いいえ|日曜日だけ',0,'Tuesday follows the usual hours. Five is before the six o’clock close.'],
  ],'さくらパン店　午前九時から 午後六時まで。日曜日だけ 午後四時までです。月曜日は 休みです。'),
  ...audio('cafe', [
    ['何を 食べますか。','カレー|サンドイッチ|ケーキ',1,'サンドイッチを一つ means one sandwich.'],
    ['飲み物は 何ですか。','水|コーヒー|アイスティー',2,'The customer asks for アイスティー, iced tea.'],
    ['店の中で 食べますか。','いいえ|はい|まだ わかりません',0,'いいえ rejects eating inside. 持ち帰り means takeaway.'],
  ]),
  ...audio('bus', [
    ['どこへ 行きたいですか。','学校|駅|店',1,'駅に行きますか asks if the bus goes to the station.'],
    ['どのバスに 乗りますか。','このバス|次のバス|きのうのバス',1,'次のバスに乗ってください means take the next bus.'],
    ['バスは 何時に 来ますか。','九時|十時半|九時半',2,'九時半 means half past nine. Listen for 半 after 時.'],
  ]),
]
const n4 = [
  ...items('Vocabulary', [
    ['準備 → ？','じゅんぴ|じゅんび|しゅんび|じゅび',1,'準備 (じゅんび) means preparation. The second character has a voiced b.'],
    ['旅行の（　）を立てました。','気分|住所|計画|故障',2,'計画を立てる is the expression for making a plan.'],
    ['駅まで 歩いて（　）十分です。','だいたい|ぜひ|けっして|ちっとも',0,'だいたい before a duration means approximately.'],
    ['おくれます → ？','送れます|帰れます|乗れます|遅れます',3,'遅れる means to be late. 送れる means to be able to send.'],
    ['病院 → ？','びよういん|びょういん|びょいん|びょうえん',1,'びょういん is a hospital. びよういん with a full-sized よ is a hair salon.'],
    ['この機械の（　）を教えてください。','使い方|使う方です|使って方|使いな方',0,'Attach 方 to the verb stem 使い to mean how to use something.'],
    ['「急いでください」と近い意味は？','待ってください|休んでください|早くしてください|座ってください',2,'急ぐ means to hurry. 早くしてください asks someone to be quick.'],
    ['電車が（　）ので、座れませんでした。','すいていた|空だった|静かだった|込んでいた',3,'込んでいた means crowded, explaining why there was no seat.'],
    ['店員 → ？','ていん|てんいん|てんじん|みせひと',1,'店 (てん) and 員 (いん) form the word for a shop assistant.'],
    ['図書館で借りた本を（　）。','返しました|貸しました|通いました|降りました',0,'借りる means borrow. Its counterpart here is 返す, to return a book.'],
  ]),
  ...items('Grammar', [
    ['日本へ行った（　）があります。','ため|ところ|こと|ほう',2,'Past plain form + ことがある describes a past experience.'],
    ['雨が（　）そうです。かさを持っていこう。','降るの|降り|降って|降ったの',1,'Verb stem + そう describes appearance. It looks about to rain.'],
    ['音楽を（　）ながら勉強します。','聞き|聞く|聞いて|聞いた',0,'Use the ます stem before ながら for two simultaneous actions.'],
    ['薬を飲んだ（　）、まだ頭が痛いです。','ために|からこそ|までに|のに',3,'のに contrasts taking medicine with the unexpected continuing pain.'],
    ['明日までに宿題を（　）なりません。','出しては|出さなければ|出すと|出したら',1,'出さない becomes 出さなければ before なりません to express obligation.'],
    ['窓が（　）います。風が入ってきます。','開ける|開いた|開いて|開く',2,'Intransitive 開く plus ている describes the resulting open state.'],
    ['忘れない（　）、手帳に書きました。','ように|そうに|ことに|らしく',0,'Negative verb + ように gives the purpose of avoiding an outcome.'],
    ['この本は字が大きくて（　）です。','読むやすい|読んでやすい|読みやすくて|読みやすい',3,'Verb stem + やすい means easy to do. Large letters make the book easy to read.'],
  ]),
  ...items('Reading', [
    ['予定が変わった理由は？','会議があるから|雨が降るから|駅が遠いから|店が休みだから',0,'会議が入りました explains the change. The message does not mention weather.'],
    ['何時に会うことになりましたか。','六時|六時半|七時|七時半',2,'六時ではなく rejects six. 七時 is the replacement time.'],
    ['先に着いた人はどうしますか。','駅で待つ|店に入る|家に帰る|電話する',1,'先に着いたら introduces a condition. 店に入って待って directs the early arrival inside.'],
  ],'田中さんへ　急に会議が入りました。今晩は六時ではなく、七時に駅の近くのレストランで会いましょう。先に着いたら、店に入って待っていてください。'),
  ...items('Reading', [
    ['参加するにはいつまでに申し込みますか。','金曜日|土曜日|日曜日|木曜日',3,'木曜日までに means no later than Thursday. Saturday is the activity date.'],
    ['雨の場合は何をしますか。','公園を掃除する|学校で話を聞く|何もしない|駅に集まる',1,'雨のときは switches the activity to a talk at school.'],
    ['参加する人が用意する物は？','飲み物|手袋|お金|昼ご飯',0,'飲み物は自分で asks participants to bring drinks. Gloves are provided.'],
  ],'土曜日の朝、公園を掃除します。参加したい人は木曜日までに申し込んでください。手袋はこちらで用意しますが、飲み物は自分で持ってきてください。雨のときは学校で公園の歴史について話を聞きます。'),
  ...audio('weekend', [
    ['最初の予定が変わったのはなぜですか。','映画館が休みだから|仕事があるから|授業があるから',1,'アルバイトがあるんだ explains the conflict with Saturday.'],
    ['二人はいつ会いますか。','土曜の午後|日曜の午前|日曜の午後',2,'Combine the counterproposal 日曜日 with 午後二時, 2 pm.'],
    ['待ち合わせの場所はどこですか。','映画館の前|映画館の中|駅の前',0,'映画館の前で会おう suggests meeting in front of the cinema.'],
  ]),
  ...audio('bus', [
    ['今来ているバスについて、正しいのは？','駅に行く|駅に行かない|九時半に来る',1,'The driver begins with いいえ. The time given later refers to another bus.'],
    ['「行くなら」はここでどんな意味ですか。','行った後で|行かないので|行きたい場合は',2,'なら takes the traveller’s destination as a condition for the advice.'],
    ['今九時十分なら、次のバスまで何分ですか。','二十分|十分|三十分',0,'The driver says 9:30. Subtract the 9:10 in the question to get twenty minutes.'],
  ]),
]
export const papers = { N5: n5, N4: n4 }
export const fullPapers = { N5: fullN5, N4: fullN4 }
export function examSections(level: Level, full: boolean) {
  if (!full) return sections
  const paper = fullPapers[level]
  const bounds = [0, paper.findIndex(q => q.skill === 'Grammar'), paper.findIndex(q => q.skill === 'Listening'), paper.length]
  return sections.map((s,i) => ({ ...s, start: bounds[i], end: bounds[i+1], minutes: levels[level].minutes[i] }))
}
export const sections = [
  { name: 'Vocabulary', start: 0, end: 10, minutes: 6 },
  { name: 'Grammar & reading', start: 10, end: 24, minutes: 14 },
  { name: 'Listening', start: 24, end: 30, minutes: 5 },
]
export function report(paper: Item[], answers: number[]) {
  return skills.map(skill => {
    const indices = paper.flatMap((q, i) => q.skill === skill ? [i] : [])
    const misses = indices.filter(i => answers[i] !== paper[i].answer)
    return { skill, misses, total: indices.length, right: indices.length - misses.length }
  }).sort((a,b) => a.right / a.total - b.right / b.total)
}
export function remaining(deadline: number, now: number) {
  return Math.max(0, Math.ceil((deadline - now) / 1000))
}
