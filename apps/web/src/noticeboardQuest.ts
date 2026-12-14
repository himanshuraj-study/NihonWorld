import { vowels } from './vowels.ts'

export const noticeboardQuest = {
  id: 'village-noticeboard',
  title: 'Restore the village noticeboard',
  xp: 30,
  prompts: [
    { ...vowels[0], choices: ['い', 'あ', 'え'] },
    { ...vowels[3], choices: ['え', 'お', 'う'] },
    { ...vowels[2], choices: ['お', 'い', 'う'] },
  ],
} as const
