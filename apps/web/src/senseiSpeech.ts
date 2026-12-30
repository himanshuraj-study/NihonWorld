// Keep sentence boundaries so the voice pauses between unrelated examples.
export function japaneseSpeech(answer: string) {
  const text = answer.normalize('NFC').replaceAll('**', '')
  const runs = text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々、・「」『』\d０-９ \u3000]+[。！？]?/gu) ?? []
  return runs.map(run => run.trim())
    .filter(run => /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(run))
    .map(run => /[。！？]$/.test(run) ? run : run + '。')
    .join(' ')
}
