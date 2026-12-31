import { passMark } from './vowels.ts'

export type Line = [japanese: string, romaji: string, meaning: string]
type Pattern = [form: string, explanation: string, first: Line, second: Line]
type Check = [prompt: string, options: [string,string,string], answer: number, why: string]
export type Chapter = {
  id: string; title: string; japanese: string; goal: string; scene: string
  words: Line[]; patterns: Pattern[]; speakers: [string,string]; dialogue: Line[]
  pitfall: string; task: string; model: Line; quiz: Check[]
}

export function gradeChapter(chapter: Chapter, answers: number[]) {
  if (answers.length !== chapter.quiz.length || answers.some(n => !Number.isInteger(n) || n < 0 || n > 2))
    throw new Error('Invalid chapter attempt')
  return chapter.quiz.filter((q,i) => q[2] === answers[i]).length
}

export function passedChapter(chapter: Chapter, best = -1) {
  return best * 100 >= chapter.quiz.length * passMark
}

export function matchesChapter(c: Chapter, query: string) {
  const normalize = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
  return normalize([c.title,c.japanese,c.goal,c.scene,...c.words.flat(),...c.patterns.flat(2),...c.dialogue.flat()].join(' '))
    .includes(normalize(query.trim()))
}

export const chapters: Chapter[] = [
  {
    id: 'hello', title: 'First introductions', japanese: 'はじめまして',
    goal: 'Greet a classmate, introduce yourself and ask a polite question.',
    scene: 'It’s your first morning at language school. Aoi sits beside you. Listen for the difference between a statement and a question as you read both parts aloud.',
    words: [
      ['はじめまして','Hajimemashite','Nice to meet you (first meeting)'],
      ['私','watashi','I, me'], ['学生','gakusei','student'], ['大学生','daigakusei','university student'],
      ['先生','sensei','teacher (title)'], ['日本','Nihon','Japan'], ['インド','Indo','India'],
      ['はい','hai','yes'], ['いいえ','iie','no'], ['よろしくお願いします','Yoroshiku onegai shimasu','A polite way to close an introduction'],
    ],
    patterns: [
      ['A は B です','Start with what you are talking about. は marks that topic and sounds like wa. The noun after it describes the topic. End with です to sound polite.',
        ['私は学生です。','Watashi wa gakusei desu.','I’m a student.'],
        ['田中さんは先生です。','Tanaka-san wa sensei desu.','Mr or Ms Tanaka is a teacher.']],
      ['Name + です','When it is clear who is speaking, leave out 私は. Use さん after someone else’s name to show respect. In an introduction, say your own name without さん.',
        ['ミナです。','Mina desu.','I’m Mina.'],
        ['こちらはあおいさんです。','Kochira wa Aoi-san desu.','This is Aoi.']],
      ['です → ですか','Keep the words in the same order and add か. In a reply, はい confirms the idea. After いいえ, you can give the correct information instead.',
        ['大学生ですか。','Daigakusei desu ka.','Are you a university student?'],
        ['いいえ、高校生です。','Iie, kōkōsei desu.','No, I’m a high school student.']],
    ],
    speakers: ['Mina','Aoi'],
    dialogue: [
      ['はじめまして。ミナです。','Hajimemashite. Mina desu.','Nice to meet you. I’m Mina.'],
      ['はじめまして。あおいです。','Hajimemashite. Aoi desu.','Nice to meet you. I’m Aoi.'],
      ['あおいさんは大学生ですか。','Aoi-san wa daigakusei desu ka.','Aoi, are you a university student?'],
      ['はい、大学生です。よろしくお願いします。','Hai, daigakusei desu. Yoroshiku onegai shimasu.','Yes, I am. It’s a pleasure to meet you.'],
    ],
    pitfall: 'はじめまして belongs to a first meeting. Tomorrow morning, greet the same classmate with おはようございます (ohayō gozaimasu, good morning).',
    task: 'Introduce yourself as a university student. Use your name instead of Mina’s, then end politely.',
    model: ['はじめまして。ミナです。大学生です。よろしくお願いします。','Hajimemashite. Mina desu. Daigakusei desu. Yoroshiku onegai shimasu.','Nice to meet you. I’m Mina, a university student. I look forward to getting to know you.'],
    quiz: [
      ['You meet someone for the first time. What fits?',['おやすみなさい','はじめまして','また明日'],1,'はじめまして opens a first introduction. The other choices mean good night and see you tomorrow.'],
      ['How do you say は in 私は学生です。',['wa','ha','o'],0,'As a topic marker, は sounds like wa.'],
      ['You are Mina. Introduce yourself politely.',['ミナさんです。','ミナですか。','ミナです。'],2,'Leave さん off your own name. か would turn this into a question.'],
      ['Ask whether Aoi is a student. あおいさんは学生です＿。',['を','か','の'],1,'か after です makes a polite question.'],
      ['What did Aoi confirm in the dialogue?',['She is a university student.','She is a teacher.','She is from India.'],0,'はい、大学生です confirms that she studies at university.'],
    ],
  },
  {
    id: 'belongings', title: 'Whose notebook?', japanese: 'だれのノートですか',
    goal: 'Point out an object, name it and find its owner.',
    scene: 'Someone left a notebook on a desk after class. Picture yourself standing by the door and Aoi holding the notebook. The right pointing word depends on who is speaking.',
    words: [
      ['これ','kore','this one, near me'],['それ','sore','that one, near you'],['あれ','are','that one over there'],
      ['何','nan','what (before です)'],['だれ','dare','who'],['ノート','nōto','notebook'],
      ['本','hon','book'],['かばん','kaban','bag'],['傘','kasa','umbrella'],['私の','watashi no','my, mine'],
    ],
    patterns: [
      ['これ・それ・あれ','These words stand on their own. Use これ for something you hold, それ for something near the listener and あれ for something far from both of you.',
        ['これは何ですか。','Kore wa nan desu ka.','What is this?'],
        ['あれは図書館です。','Are wa toshokan desu.','That building over there is the library.']],
      ['この・その・あの + noun','Use the forms ending in の directly before the thing you are pointing to. これ means “this one” but この本 means “this book”. The distance rule stays the same.',
        ['この本は私のです。','Kono hon wa watashi no desu.','This book is mine.'],
        ['そのかばんはミナさんのですか。','Sono kaban wa Mina-san no desu ka.','Is that bag yours, Mina?']],
      ['Owner の object','Put the owner first and link it to the object with の. Replace the owner with だれ to ask whose. When both people know the object, you can leave it out after の.',
        ['これはだれの傘ですか。','Kore wa dare no kasa desu ka.','Whose umbrella is this?'],
        ['あおいさんのです。','Aoi-san no desu.','It’s Aoi’s.']],
    ],
    speakers: ['Aoi','Mina'],
    dialogue: [
      ['これはだれのノートですか。','Kore wa dare no nōto desu ka.','Whose notebook is this?'],
      ['それは私のです。','Sore wa watashi no desu.','That one is mine.'],
      ['この傘もミナさんのですか。','Kono kasa mo Mina-san no desu ka.','Is this umbrella yours too, Mina?'],
      ['いいえ、田中さんのです。','Iie, Tanaka-san no desu.','No, it’s Tanaka’s.'],
    ],
    pitfall: 'Aoi says これ and Mina says それ about the same notebook. It hasn’t moved. The speaker has changed. In the third line, も means “too”.',
    task: 'Hold up a book and ask whose it is. Now answer as its owner standing across the room.',
    model: ['これはだれの本ですか。／それは私のです。','Kore wa dare no hon desu ka. / Sore wa watashi no desu.','Whose book is this? / That’s mine.'],
    quiz: [
      ['You hold a pen. How do you say “this one”?',['あれ','それ','これ'],2,'これ is close to the speaker.'],
      ['Choose “that book” near the listener.',['その本','それ本','あの本'],0,'その comes before a noun and refers to something near the listener.'],
      ['Complete “Aoi’s bag”. あおいさん＿かばん',['で','の','か'],1,'の connects the owner to the bag.'],
      ['Which phrase asks “whose umbrella”?',['何の本','この傘','だれの傘'],2,'だれ means who. だれの asks who owns it.'],
      ['Who owns the umbrella in the dialogue?',['Mina','Tanaka','Aoi'],1,'Mina answers 田中さんのです and leaves out 傘.'],
    ],
  },
  {
    id: 'morning', title: 'A day on campus', japanese: '私の一日',
    goal: 'Tell the time, describe a routine and say when you do something.',
    scene: 'Your first lecture starts soon. Compare your morning with Ren’s and work out how much time he has between waking up and leaving home.',
    words: [
      ['毎朝','maiasa','every morning'],['今日','kyō','today'],['明日','ashita','tomorrow'],
      ['何時','nanji','what time'],['七時','shichiji','seven o’clock'],['半','han','half past'],
      ['起きます','okimasu','get up'],['寝ます','nemasu','go to bed'],['行きます','ikimasu','go'],['家を出ます','ie o demasu','leave home'],
    ],
    patterns: [
      ['Hour + 時 + 半','Add 時 (ji) to the hour. Add 半 for thirty minutes past. Practise the special hour readings 四時 (yoji), 七時 (shichiji) and 九時 (kuji).',
        ['今、何時ですか。','Ima, nanji desu ka.','What time is it now?'],
        ['午前九時半です。','Gozen kuji han desu.','It’s 9:30 in the morning.']],
      ['Time に verb','に marks a specific time. Put it after the complete time, including 半. Relative words such as 今日 and 明日 and routines such as 毎朝 usually stand alone.',
        ['毎朝七時に起きます。','Maiasa shichiji ni okimasu.','I get up at seven every morning.'],
        ['明日、学校に行きます。','Ashita, gakkō ni ikimasu.','I’ll go to school tomorrow.']],
      ['ます → ません','Polite verbs ending in ます can describe a habit or a future plan. Replace ます with ません to make the negative. Keep the time and place in front of the verb.',
        ['午後十時に寝ます。','Gogo jūji ni nemasu.','I go to bed at 10 pm.'],
        ['日曜日は学校に行きません。','Nichiyōbi wa gakkō ni ikimasen.','I don’t go to school on Sundays.']],
    ],
    speakers: ['Mina','Ren'],
    dialogue: [
      ['毎朝何時に起きますか。','Maiasa nanji ni okimasu ka.','What time do you get up every morning?'],
      ['六時半に起きます。','Rokuji han ni okimasu.','I get up at half past six.'],
      ['何時に家を出ますか。','Nanji ni ie o demasu ka.','When do you leave home?'],
      ['七時半に家を出ます。','Shichiji han ni ie o demasu.','I leave home at half past seven.'],
    ],
    pitfall: 'In 明日、学校に行きます, に marks the destination 学校. A sentence can contain both uses, as in 八時に学校に行きます (I go to school at eight).',
    task: 'Describe a morning when you get up at seven and leave home at eight thirty.',
    model: ['七時に起きます。八時半に家を出ます。','Shichiji ni okimasu. Hachiji han ni ie o demasu.','I get up at seven. I leave home at eight thirty.'],
    quiz: [
      ['How do you read 四時?',['yonji','yoji','shiji'],1,'The hour four is yoji.'],
      ['Which means 9:30 am?',['午後九時半','午前七時半','午前九時半'],2,'午前 means am, 九時 is nine and 半 adds thirty minutes.'],
      ['I get up at eight. 八時＿起きます。',['に','の','を'],0,'A specific time goes before に.'],
      ['How do you say “I won’t go”?',['行きます','行きません','起きません'],1,'Replace the ます of 行きます with ません.'],
      ['How long does Ren have before leaving?',['30 minutes','90 minutes','60 minutes'],2,'六時半 to 七時半 is one hour.'],
    ],
  },
  {
    id: 'cafe', title: 'Lunch at the café', japanese: 'カフェで昼ご飯',
    goal: 'Order food, give quantities and ask how much to pay.',
    scene: 'You stop at a small café near campus. The menu lists curry at 600 yen and tea at 200 yen. Try to predict the total before the server gives it.',
    words: [
      ['水','mizu','water'],['お茶','ocha','tea'],['カレー','karē','curry'],['パン','pan','bread'],
      ['一つ','hitotsu','one item'],['二つ','futatsu','two items'],['三つ','mittsu','three items'],
      ['いくら','ikura','how much'],['円','en','yen'],['お願いします','onegai shimasu','please (a request)'],
    ],
    patterns: [
      ['Item を ください','Say the item first, then を (pronounced o), then ください. This is a polite way to ask someone to give you something. お願いします also works when placing an order.',
        ['水をください。','Mizu o kudasai.','Water, please.'],
        ['お茶をお願いします。','Ocha o onegai shimasu.','Tea, please.']],
      ['Item を quantity ください','Put a general counter after を to say how many items you want. For a list, use と to connect nouns. When ordering two different quantities, repeat the item and count together.',
        ['パンを二つください。','Pan o futatsu kudasai.','Two pieces of bread, please.'],
        ['カレーとお茶をください。','Karē to ocha o kudasai.','Curry and tea, please.']],
      ['いくらですか','Point to an item and ask its price with これはいくらですか. Use 全部で to ask for the whole bill. Listen for sound changes in 三百 (sanbyaku), 六百 (roppyaku) and 八百 (happyaku).',
        ['これはいくらですか。','Kore wa ikura desu ka.','How much is this?'],
        ['三百円です。','Sanbyaku en desu.','It’s 300 yen.']],
    ],
    speakers: ['Server','Mina'],
    dialogue: [
      ['ご注文は？','Go-chūmon wa?','What would you like?'],
      ['カレーを一つと、お茶を一つお願いします。','Karē o hitotsu to, ocha o hitotsu onegai shimasu.','One curry and one tea, please.'],
      ['全部で八百円です。','Zenbu de happyaku en desu.','That’s 800 yen in total.'],
      ['ありがとうございます。','Arigatō gozaimasu.','Thank you very much.'],
    ],
    pitfall: 'いくら asks about price. いくつ (ikutsu) asks how many. Listen for ら or つ at the end before deciding whether to answer in yen or items.',
    task: 'Ask for two curries, then ask the total. Work out the price using the menu above.',
    model: ['カレーを二つください。全部でいくらですか。','Karē o futatsu kudasai. Zenbu de ikura desu ka.','Two curries, please. How much altogether? At 600 yen each, expect 1,200 yen.'],
    quiz: [
      ['Ask for water. 水＿ください。',['を','の','に'],0,'を marks the item being requested.'],
      ['What does パンを二つください mean?',['One tea, please.','Two pieces of bread, please.','Three pieces of bread, please.'],1,'パン means bread. 二つ counts two items.'],
      ['Join curry and tea. カレー＿お茶',['は','か','と'],2,'と connects the two nouns in an order.'],
      ['Ask for the total price.',['全部でいくらですか。','何時ですか。','だれのですか。'],0,'全部で means altogether and いくら asks the price.'],
      ['What is Mina’s total in the dialogue?',['六百円','八百円','千円'],1,'One curry and one tea cost 600 + 200 yen. 八百 is happyaku.'],
    ],
  },
  {
    id: 'library', title: 'Finding the library', japanese: '図書館はどこですか',
    goal: 'Ask for directions, describe a location and find a friend.',
    scene: 'Aoi is waiting in the library. You can see a station and a park, but the library sign is hidden. Ask a passer-by which landmark is beside the library and where to find the entrance.',
    words: [
      ['図書館','toshokan','library'],['駅','eki','station'],['公園','kōen','park'],['入口','iriguchi','entrance'],
      ['右','migi','right'],['左','hidari','left'],['前','mae','front'],['隣','tonari','next to'],
      ['中','naka','inside'],['どこ','doko','where'],
    ],
    patterns: [
      ['Place は どこですか','Begin with すみません to get someone’s attention. Name your destination as the topic. The question word どこ takes the position where you would put the answer.',
        ['すみません、駅はどこですか。','Sumimasen, eki wa doko desu ka.','Excuse me, where is the station?'],
        ['駅はあそこです。','Eki wa asoko desu.','The station is over there.']],
      ['Landmark の position','Start with the landmark you can see. Add の, then a position word. Think of 駅の右 as “the station’s right side”. A short answer can end with です.',
        ['図書館は公園の隣です。','Toshokan wa kōen no tonari desu.','The library is next to the park.'],
        ['カフェは駅の左です。','Kafe wa eki no hidari desu.','The café is to the left of the station.']],
      ['Location に あります・います','Use に for where something exists. Choose あります for objects and buildings, います for people and animals. Put the thing you are looking for before は.',
        ['本はかばんの中にあります。','Hon wa kaban no naka ni arimasu.','The book is inside the bag.'],
        ['猫は入口の前にいます。','Neko wa iriguchi no mae ni imasu.','A cat is in front of the entrance.']],
    ],
    speakers: ['Mina','Passer-by'],
    dialogue: [
      ['すみません、図書館はどこですか。','Sumimasen, toshokan wa doko desu ka.','Excuse me, where is the library?'],
      ['公園の隣にあります。','Kōen no tonari ni arimasu.','It’s next to the park.'],
      ['入口は駅の前ですか。','Iriguchi wa eki no mae desu ka.','Is the entrance in front of the station?'],
      ['はい、そうです。','Hai, sō desu.','Yes, that’s right.'],
    ],
    pitfall: 'Use に for being somewhere and で for doing something there. 図書館にいます means “I’m at the library”. 図書館で読みます means “I read at the library”.',
    task: 'You receive a message from Aoi. She says she is inside the library and her bag is on her right. Say it from her point of view.',
    model: ['図書館の中にいます。かばんは私の右にあります。','Toshokan no naka ni imasu. Kaban wa watashi no migi ni arimasu.','I’m inside the library. My bag is on my right.'],
    quiz: [
      ['Ask where the entrance is. 入口は＿ですか。',['だれ','いくら','どこ'],2,'どこ asks for a location.'],
      ['Where is the café? カフェは駅の左です。',['Left of the station','Right of the station','Inside the station'],0,'駅 is the landmark. 左 is the left side.'],
      ['Aoi is in the park. あおいさんは公園に＿。',['あります','います','読みます'],1,'Use います to say where a person is.'],
      ['The book is in the bag. 本はかばんの中＿あります。',['で','を','に'],2,'に marks the location with あります.'],
      ['Which landmark is next to the library in the dialogue?',['The park','The café','The school'],0,'公園の隣 means next to the park. The entrance is in front of the station.'],
    ],
  },
]
