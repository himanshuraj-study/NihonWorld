import type { StoryQuestion } from './stories.ts'

export type Dialogue = {
  level: 'N5' | 'N4'
  starts: [number, number, number, number]
  id: string
  title: string
  mark: string
  roles: [string, string]
  lines: [string, string][]
  questions: StoryQuestion[]
}

export const dialogues: Dialogue[] = [
  {
    level: 'N5',
    id: 'cafe', title: 'At the café', mark: '茶', roles: ['Staff', 'Customer'],
    starts: [0, 2.498, 6.553, 8.85],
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
    level: 'N5',
    id: 'bus', title: 'At the bus stop', mark: '駅', roles: ['Traveller', 'Driver'],
    starts: [0, 3.341, 8.224, 10.762],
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
    level: 'N5',
    id: 'weekend', title: 'Weekend plans', mark: '映', roles: ['Aoi', 'Ren'],
    starts: [0, 2.113, 6.147, 10.452],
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
  {
    id: "fruit", title: "At the fruit stand", mark: "果", level: "N5", roles: ["Customer","Seller"],
    starts: [0, 2.151, 3.818, 6.316],
    lines: [
      ["このりんごはいくらですか。","How much are these apples?"],
      ["一つ百円です。","They’re 100 yen each."],
      ["じゃあ、三つください。","Then I’ll take three, please."],
      ["はい、全部で三百円です。","Certainly. That’s 300 yen altogether."],
    ],
    questions: [
      {prompt: "What is the customer buying?",choices: ["Apples", "Oranges", "Bananas"],correct: 0,line: 0,why: "りんご means apple. この points to the fruit nearby."},
      {prompt: "How many do they ask for?",choices: ["One", "Two", "Three"],correct: 2,line: 2,why: "三つ (みっつ) counts three things. 一つ was the unit for the price."},
      {prompt: "How much is the whole order?",choices: ["100 yen", "300 yen", "600 yen"],correct: 1,line: 3,why: "全部で introduces the total. 三百円 is three hundred yen."},
    ],
  },
  {
    id: "classroom", title: "Before class", mark: "本", level: "N5", roles: ["Yui","Ken"],
    starts: [0, 2.325, 4.254, 7.814],
    lines: [
      ["日本語の本はどこですか。","Where is the Japanese textbook?"],
      ["机の上にありますよ。","It’s on the desk."],
      ["ありがとう。授業は何時からですか。","Thanks. What time does class start?"],
      ["十時からです。あと五分ですよ。","At ten. Five minutes to go."],
    ],
    questions: [
      {prompt: "What is Yui looking for?",choices: ["A pen", "A Japanese textbook", "A bag"],correct: 1,line: 0,why: "本 is a book. 日本語の tells you which subject it covers."},
      {prompt: "Where is it?",choices: ["On the desk", "Under the chair", "In the bag"],correct: 0,line: 1,why: "机 is a desk. 上 (うえ) means on top."},
      {prompt: "When does class start?",choices: ["9:55", "10:05", "10:00"],correct: 2,line: 3,why: "十時から means starting at ten. あと五分 tells us how long is left."},
    ],
  },
  {
    id: "lunch", title: "Lunch break", mark: "昼", level: "N5", roles: ["Hana","Kai"],
    starts: [0, 2.496, 5.764, 9.023],
    lines: [
      ["今日のお昼は何を食べますか。","What will you have for lunch today?"],
      ["カレーを食べます。一緒にどうですか。","I’ll have curry. Would you like to join me?"],
      ["いいですね。学食に行きましょう。","Sounds good. Let’s go to the campus cafeteria."],
      ["じゃあ、十二時にここで会いましょう。","Then let’s meet here at noon."],
    ],
    questions: [
      {prompt: "What will Kai eat?",choices: ["Noodles", "Rice balls", "Curry"],correct: 2,line: 1,why: "カレー is curry. 食べます identifies it as the meal."},
      {prompt: "Where does Hana suggest eating?",choices: ["At home", "Campus cafeteria", "A park"],correct: 1,line: 2,why: "学食 is short for 学生食堂, a student cafeteria."},
      {prompt: "When will they meet?",choices: ["Noon", "One o’clock", "Two o’clock"],correct: 0,line: 3,why: "十二時 means twelve o’clock. The lunch context tells us it’s noon."},
    ],
  },
  {
    id: "laundry", title: "A change in the weather", mark: "雨", level: "N4", roles: ["Nao","Jun"],
    starts: [0, 3.241, 5.465, 8.531],
    lines: [
      ["洗濯物、外に干してもいい？","Can I hang the laundry outside?"],
      ["午後から雨が降るそうだよ。","I hear it’s going to rain this afternoon."],
      ["じゃあ、部屋の中に干しておくね。","Then I’ll hang it indoors now."],
      ["ありがとう。窓も閉めてくれる？","Thanks. Could you close the window too?"],
    ],
    questions: [
      {prompt: "What does Nao want to do first?",choices: ["Hang laundry outside", "Wash the windows", "Bring in dry clothes"],correct: 0,line: 0,why: "干す means to hang something out to dry. てもいい asks permission."},
      {prompt: "Why does the plan change?",choices: ["It’s already raining", "Rain is forecast", "It’s too windy"],correct: 1,line: 1,why: "降るそうだ reports what Jun heard about the afternoon weather."},
      {prompt: "What extra task does Jun request?",choices: ["Open the door", "Fold the clothes", "Close the window"],correct: 2,line: 3,why: "窓も adds the window to the tasks. 閉めてくれる asks a favour."},
    ],
  },
  {
    id: "ticket", title: "Concert tickets", mark: "券", level: "N4", roles: ["Mika","Sota"],
    starts: [0, 2.531, 6.098, 9.975],
    lines: [
      ["もうコンサートの切符を買った？","Have you bought the concert tickets yet?"],
      ["まだ。土曜日の分はもう売り切れちゃったんだ。","No. The Saturday tickets have already sold out."],
      ["日曜日なら、まだ席があるかもしれないよ。","There might still be seats for Sunday."],
      ["じゃあ、今すぐ電話で聞いてみるよ。","Then I’ll call and ask right now."],
    ],
    questions: [
      {prompt: "What happened to the Saturday tickets?",choices: ["They got cheaper", "They sold out", "They went on sale"],correct: 1,line: 1,why: "売り切れちゃった is casual for 売り切れてしまった. They’re all gone."},
      {prompt: "How certain is Mika about Sunday seats?",choices: ["Definitely available", "Definitely sold out", "Possibly available"],correct: 2,line: 2,why: "かもしれない expresses a possibility. Mika has no confirmation yet."},
      {prompt: "What will Sota do next?",choices: ["Call to check", "Visit the venue", "Buy online"],correct: 0,line: 3,why: "電話で means by phone. 聞いてみる means to try asking."},
    ],
  },
  {
    id: "shift", title: "Changing shifts", mark: "働", level: "N4", roles: ["Rin","Taku"],
    starts: [0, 3.552, 7.003, 10.945],
    lines: [
      ["金曜日、代わりに店に出てもらえない？","Could you cover my shift at the shop on Friday?"],
      ["夕方なら大丈夫だけど、何時から？","Evening is fine. What time would I start?"],
      ["四時からなんだけど、五時までは私がいるよ。","It starts at four, but I’ll stay until five."],
      ["それなら、五時に行くね。","In that case, I’ll come at five."],
    ],
    questions: [
      {prompt: "What favour does Rin ask for?",choices: ["Close early", "Go shopping", "Cover a shift"],correct: 2,line: 0,why: "代わりに means in someone’s place. 店に出る here means work at the shop."},
      {prompt: "When is Taku available?",choices: ["In the evening", "Only in the morning", "During lunch"],correct: 0,line: 1,why: "夕方なら sets the condition that evening works."},
      {prompt: "When will Taku arrive?",choices: ["At four", "At five", "At six"],correct: 1,line: 3,why: "五時に行く confirms five. Four is the original start time."},
    ],
  },
  {
    id: "repair", title: "At the repair shop", mark: "修", level: "N4", roles: ["Customer","Staff"],
    starts: [0, 3.341, 6.726, 10.992],
    lines: [
      ["この時計、今日中に直せますか。","Can you fix this watch by the end of today?"],
      ["部品がないので、明日の午後になります。","We don’t have the part, so it’ll be tomorrow afternoon."],
      ["明日は来られないんですが、家に送ってもらえますか。","I can’t come tomorrow. Could you send it to my home?"],
      ["はい。ただ、送料が五百円かかります。","Yes. However, shipping costs 500 yen."],
    ],
    questions: [
      {prompt: "Why is there a delay?",choices: ["A part is missing", "The shop is closing", "The repairer is away"],correct: 0,line: 1,why: "部品 means part. ないので introduces the reason for the delay."},
      {prompt: "What arrangement does the customer request?",choices: ["A refund", "Pickup tomorrow", "Delivery at home"],correct: 2,line: 2,why: "家に gives the destination. 送ってもらえますか asks someone to send it."},
      {prompt: "What does the 500 yen cover?",choices: ["A spare part", "Shipping", "The repair"],correct: 1,line: 3,why: "送料 means shipping charges. The repair price is never given."},
    ],
  },
  {
    id: "hike", title: "A mountain trip", mark: "山", level: "N4", roles: ["Emi","Ryo"],
    starts: [0, 3.302, 7.046, 9.596],
    lines: [
      ["山に行くとき、何を持っていけばいい？","What should I bring when we go to the mountains?"],
      ["上の方は寒いから、上着を忘れないでね。","It’s cold higher up, so remember a jacket."],
      ["飲み物は駅で買えばいいかな。","Could I buy drinks at the station?"],
      ["店が開く前に出発するから、今夜買っておいた方がいいよ。","We’ll leave before the shop opens, so you’d better buy them tonight."],
    ],
    questions: [
      {prompt: "Why does Ryo recommend a jacket?",choices: ["It will rain", "It’s cold higher up", "It may snow at the station"],correct: 1,line: 1,why: "上の方 refers to higher ground. 寒いから supplies the reason."},
      {prompt: "Where does Emi suggest buying drinks?",choices: ["At the station", "On the mountain", "At school"],correct: 0,line: 2,why: "駅で marks where Emi is thinking of buying drinks. かな shows uncertainty."},
      {prompt: "When should Emi buy the drinks?",choices: ["At departure", "After climbing", "Tonight"],correct: 2,line: 3,why: "今夜 is tonight. 買っておく means to buy in advance, before the early departure."},
    ],
  },
  {
    id: "move", title: "Moving day", mark: "家", level: "N4", roles: ["Aya","Kenta"],
    starts: [0, 2.94, 6.431, 9.983],
    lines: [
      ["引っ越しの準備、もう終わった？","Have you finished getting ready to move?"],
      ["本は箱に入れたけど、服はまだなんだ。","I’ve packed the books in boxes, but the clothes are still left."],
      ["手伝いに行こうか。車も借りられるよ。","Shall I come help? I can borrow a car too."],
      ["車は頼んであるから、服を箱に入れるのを手伝って。","I’ve already arranged a car, so please help me pack the clothes."],
    ],
    questions: [
      {prompt: "What has Kenta already packed?",choices: ["Clothes", "Dishes", "Books"],correct: 2,line: 1,why: "本は箱に入れた describes a completed action. けど introduces the unfinished task."},
      {prompt: "What could Aya borrow?",choices: ["Boxes", "A car", "A suitcase"],correct: 1,line: 2,why: "借りられる is the potential form of 借りる, to borrow."},
      {prompt: "Which help does Kenta accept?",choices: ["Packing clothes", "Booking a car", "Buying boxes"],correct: 0,line: 3,why: "頼んである means the car is already arranged. 手伝って refers to packing clothes."},
    ],
  },
]
