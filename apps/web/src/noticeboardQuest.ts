import { lessons, vowels } from './vowels.ts'

export const noticeboardQuest = {
  id: 'village-noticeboard',
  title: 'Restore the village noticeboard',
  speaker: 'Schoolteacher',
  intro: 'The schoolteacher needs help restoring three words on the village noticeboard for a trip to the sea.',
  request: 'A few kana have faded. Use the English clues to put the missing characters back.',
  result: 'Noticeboard restored',
  thanks: 'Thank you! Now everyone knows to meet at the station in the morning for our trip to the sea.',
  xp: 30,
  prompts: [
    { ...vowels[0], choices: ['い', 'あ', 'え'] },
    { ...vowels[3], choices: ['え', 'お', 'う'] },
    { ...vowels[2], choices: ['お', 'い', 'う'] },
  ],
} as const

const cards = lessons['hiragana-k-row'].cards
export const trailQuest = {
  id: 'village-trail-cards',
  title: 'Aoi’s trail cards',
  speaker: 'Aoi · Trail guide',
  intro: 'Aoi is preparing a listening game for the school walk.',
  request: 'You’ve learned the K-row! Rain washed the first kana off my word cards. Can you fill them in?',
  result: 'Trail cards restored',
  thanks: 'Now we can play! Point to your mouth, use your voice and listen for the echo.',
  xp: 30,
  prompts: [
    { ...cards[2], choices: ['か', 'き', 'く'] },
    { ...cards[4], choices: ['こ', 'け', 'か'] },
    { ...cards[1], choices: ['く', 'き', 'こ'] },
  ],
} as const

export type Quest = typeof noticeboardQuest | typeof trailQuest
