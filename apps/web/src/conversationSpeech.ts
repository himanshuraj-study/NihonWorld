// Readings for the selected replies, including common recognition variants.
const readings: Record<string, string> = {
  'お願い': 'おねがい', '下さい': 'ください', '卵': 'たまご', '無し': 'なし',
  '甘口': 'あまくち', '辛口': 'からくち', '水': 'みず', '茶': 'ちゃ',
  '探し': 'さがし', '鞄': 'かばん', '欲しい': 'ほしい', 'mサイズ': 'えむサイズ',
  'lサイズ': 'えるサイズ', '黒': 'くろ', '青': 'あお', '現金': 'げんきん', '払い': 'はらい',
  '初めまして': 'はじめまして', '言います': 'いいます', '来ました': 'きました',
  '大学生': 'だいがくせい', '会社員': 'かいしゃいん', '音楽': 'おんがく',
  '聴く': 'きく', '聞く': 'きく', '事': 'こと', '読書': 'どくしょ',
  '京都': 'きょうと', '大阪': 'おおさか', '一枚': 'いちまい', '1枚': 'いちまい',
  '二枚': 'にまい', '2枚': 'にまい', '片道': 'かたみち', '往復': 'おうふく',
  '指定席': 'していせき', '自由席': 'じゆうせき', '予約': 'よやく', '空いて': 'あいて',
  '部屋': 'へや', '田中': 'たなか', '鈴木': 'すずき', '申し': 'もうし',
  '一泊': 'いっぱく', '1泊': 'いっぱく', '二泊': 'にはく', '2泊': 'にはく', '朝食': 'ちょうしょく',
}
const words = new RegExp(Object.keys(readings).join('|'), 'gu')

export function readingOf(text: string) {
  return text.normalize('NFKC').toLowerCase().replace(/[\p{P}\s]/gu, '')
    .replace(words, word => readings[word])
    .replace(/[ァ-ヶ]/gu, kana => String.fromCharCode(kana.charCodeAt(0) - 96))
}

export function compareReply(target: string, input: string) {
  const expected = readingOf(target)
  const heard = readingOf(input)
  if (!heard) return null
  let first = 0
  while (first < expected.length && expected[first] === heard[first]) first++
  const mismatch = expected[first]
  const tip = expected === heard ? 'The words match. Try saying the line again at normal speed.'
    : !mismatch ? 'There are extra sounds at the end. Try stopping after the last word.'
    : mismatch === 'っ' ? 'Pause for one beat before the next consonant.'
    : mismatch === 'ー' ? 'Hold the previous vowel for another beat.'
    : mismatch === 'を' ? 'The particle を is pronounced “o”.'
    : mismatch === 'は' && expected.startsWith('たまごは') && first === 3 ? 'Here は marks the topic and sounds like “wa”.'
    : 'Listen slowly and repeat from 「' + expected.slice(first, first + 4) + '」.'
  return { expected, heard, first, tip, match: expected === heard }
}
