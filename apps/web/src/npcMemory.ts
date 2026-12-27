import { trailQuest, type Quest } from './noticeboardQuest.ts'
import { basicLessonIds, lessonIds, lessons, type LessonId } from './vowels.ts'

export function checkpointKey(quest: Quest) {
  return 'nihonworld.guest.quest.' + quest.id
}

export function readCheckpoint(quest: Quest, saved: string | null) {
  const index = Number(saved)
  return Number.isInteger(index) && index > 0 && index < quest.prompts.length ? index : 0
}

export function greeting(quest: Quest, passed: LessonId[], finished: boolean, index: number) {
  const guide = quest.id === trailQuest.id
  const latest = lessonIds.filter(id => passed.includes(id)).at(-1)
  const milestone = lessonIds.every(id => passed.includes(id)) ? 'You’ve finished all Hiragana lessons!'
    : latest === basicLessonIds.at(-1) ? 'You’ve finished all ten basic Hiragana lessons!'
    : latest ? `You passed ${lessons[latest].title}!` : ''
  if (finished) {
    const thanks = guide ? 'Your cards are still a hit on our walks.' : 'Everyone found the station thanks to your noticeboard.'
    return `${thanks} ${milestone} Want to practise again?`
  }
  if (index) return `Welcome back! You finished ${index} of ${quest.prompts.length} words. Ready for the next one?`
  return `${milestone} ${guide ? 'Rain washed the first kana off my trail cards. Can you help?' : quest.request}`
}
