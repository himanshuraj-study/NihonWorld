import type { StoryQuestion } from './stories.ts'

export type Dialogue = {
  id: string
  title: string
  mark: string
  roles: [string, string]
  lines: [string, string][]
  questions: StoryQuestion[]
}

export const dialogues: Dialogue[] = [
  {
    id: 'cafe', title: 'At the café', mark: '茶', roles: ['Staff', 'Customer'],
    lines: [
      ['いらっしゃいませ。ご注文は？', 'Welcome. What would you like?'],
      ['サンドイッチを一つと、アイスティーをお願いします。', 'One sandwich and an iced tea, please.'],
      ['店内でお召し上がりですか？', 'Will you be eating here?'],
      ['いいえ、持ち帰りでお願いします。', 'No, to go, please.'],
    ],
    questions: [
      { prompt: 'What food does the customer order?', choices: ['Cake', 'A sandwich', 'Curry'], correct: 1, line: 1, why: 'サンドイッチ is a sandwich. 一つ means one.' },
      { prompt: 'Which drink goes with it?', choices: ['Hot tea', 'Iced coffee', 'Iced tea'], correct: 2, line: 1, why: 'アイス means iced here. ティー means tea.' },
      { prompt: 'Where will the customer eat?', choices: ['Away from the café', 'Inside the café', 'At the counter'], correct: 0, line: 3, why: '持ち帰り means takeaway. The customer declines the offer to eat inside.' },
    ],
  },
  {
    id: 'bus', title: 'At the bus stop', mark: '駅', roles: ['Traveller', 'Driver'],
    lines: [
      ['すみません。このバスは駅に行きますか？', 'Excuse me. Does this bus go to the station?'],
      ['いいえ。駅に行くなら、次のバスに乗ってください。', 'No. For the station, please take the next bus.'],
      ['次のバスは何時に来ますか？', 'When does the next bus come?'],
      ['九時半に来ますよ。', 'It comes at half past nine.'],
    ],
    questions: [
      { prompt: 'Where is the traveller going?', choices: ['The park', 'The airport', 'The station'], correct: 2, line: 0, why: '駅 is the station. に marks the destination.' },
      { prompt: 'What does the driver suggest?', choices: ['Take the next bus', 'Get on this bus', 'Walk from here'], correct: 0, line: 1, why: '次の means next. 乗ってください is a polite request to board.' },
      { prompt: 'When does the right bus arrive?', choices: ['9:00', '9:30', '10:30'], correct: 1, line: 3, why: '九時 is nine o’clock. 半 adds half an hour.' },
    ],
  },
  {
    id: 'weekend', title: 'Weekend plans', mark: '映', roles: ['Aoi', 'Ren'],
    lines: [
      ['土曜日に映画を見に行かない？', 'Want to go see a movie on Saturday?'],
      ['土曜日はアルバイトがあるんだ。日曜日はどう？', 'I have a part-time job on Saturday. How about Sunday?'],
      ['いいよ。じゃあ、午後二時に映画館の前で会おう。', 'Sure. Let’s meet in front of the cinema at two in the afternoon.'],
      ['うん。じゃあ、日曜日にね。', 'Okay. See you on Sunday.'],
    ],
    questions: [
      { prompt: 'Why is Saturday difficult for Ren?', choices: ['Work', 'School', 'A family visit'], correct: 0, line: 1, why: 'アルバイト means a part-time job.' },
      { prompt: 'Which day do they agree on?', choices: ['Friday', 'Sunday', 'Saturday'], correct: 1, line: 3, why: '日曜日 confirms Sunday. Saturday was the original suggestion.' },
      { prompt: 'Where will they meet at 2 pm?', choices: ['At the station', 'Inside the cinema', 'In front of the cinema'], correct: 2, line: 2, why: '映画館 means cinema. の前で places the meeting in front of it.' },
    ],
  },
]
