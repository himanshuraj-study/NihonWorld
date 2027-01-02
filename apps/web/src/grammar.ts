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
  {
    id: 'exist', mark: 'に', title: 'Say what is there', pattern: 'Place に noun が あります／います',
    explanation: "Use に for the place where something exists and が for the person or thing you find there. Choose います for people and animals, あります for objects and plants. Contrast 図書館で読む (read at the library) with 図書館にいる (be at the library).",
    examples: [["机の上に本があります。","Tsukue no ue ni hon ga arimasu.","There is a book on the desk."],["庭に猫がいます。","Niwa ni neko ga imasu.","There is a cat in the garden."]],
    build: ["机の上に","本が","あります"], meaning: "There is a book on the desk.",
    quiz: [
      q("公園に犬が（　）。", ["います","あります","します"], 0, "A dog is an animal, so use います."),
      q("駅の前に店が（　）。", ["います","あります","行きます"], 1, "The shop is an inanimate place."),
      q("部屋（　）ベッドがあります。", ["を","へ","に"], 2, "に marks where the bed exists."),
      q("庭に何（　）ありますか。", ["が","を","へ"], 0, "が marks the unknown thing in the garden."),
    ],
  },
  {
    id: 'polite', mark: 'ます', title: 'Change time and polarity', pattern: 'Verb stem + ます／ました',
    explanation: "Start with a polite verb such as 食べます. Keep 食べ and change the ending. ます covers habits and future actions, ません makes them negative, ました marks past and ませんでした means did not. Look for time words before choosing the ending.",
    examples: [["毎朝パンを食べます。","Maiasa pan o tabemasu.","I eat bread every morning."],["昨日は学校に行きませんでした。","Kinō wa gakkō ni ikimasen deshita.","I did not go to school yesterday."]],
    build: ["毎朝","パンを","食べます"], meaning: "I eat bread every morning.",
    quiz: [
      q("昨日、映画を（　）。", ["見ました","見ます","見ません"], 0, "昨日 means yesterday. Use a past ending."),
      q("明日は仕事を（　）。 I will not work.", ["しました","しませんでした","しません"], 2, "しません is non-past negative."),
      q("先週、本を読み（　）。 I did not read.", ["ません","ます","ませんでした"], 2, "Keep 読み and add the negative past ending."),
      q("毎日水を（　）。 A current habit", ["飲みました","飲みます","飲みませんでした"], 1, "The affirmative non-past describes a habit."),
    ],
  },
  {
    id: 'describe', mark: 'な', title: 'Describe people and things', pattern: 'い adjective + noun／な adjective + な + noun',
    explanation: "い adjectives attach directly to nouns. A な adjective needs な before a noun but drops it before です. きれい ends in い but belongs to the な group. For a negative, change 高い to 高くない or 静か to 静かではない.",
    examples: [["これは高い時計です。","Kore wa takai tokei desu.","This is an expensive watch."],["ここは静かな町です。","Koko wa shizuka na machi desu.","This is a quiet town."]],
    build: ["これは","高い","時計です"], meaning: "This is an expensive watch.",
    quiz: [
      q("（　）花ですね。", ["きれいい","きれいな","きれいの"], 1, "きれい takes な before 花."),
      q("（　）車です。", ["新しいな","新しの","新しい"], 2, "新しい directly modifies 車."),
      q("この店は（　）です。", ["静か","静かな","静かに"], 0, "Before です leave off な."),
      q("今日は寒（　）です。 It is not cold.", ["いない","くない","じゃない"], 1, "Replace the final い with くない."),
    ],
  },
  {
    id: 'request', mark: 'て', title: 'Make polite requests', pattern: 'Verb て form + ください',
    explanation: "For 食べる and 見る drop る and add て. For other verbs learn the ending groups. う・つ・る become って, む・ぶ・ぬ become んで, く becomes いて, ぐ becomes いで and す becomes して. Remember 行って, して and 来て (きて) separately.",
    examples: [["ここに名前を書いてください。","Koko ni namae o kaite kudasai.","Please write your name here."],["この文を読んでください。","Kono bun o yonde kudasai.","Please read this sentence."]],
    build: ["ここに","名前を","書いてください"], meaning: "Please write your name here.",
    quiz: [
      q("少し（　）ください。", ["待ちて","待つて","待って"], 2, "待つ ends in つ, so it becomes 待って."),
      q("水を（　）ください。", ["飲みて","飲んで","飲って"], 1, "飲む belongs to the む group."),
      q("駅へ（　）ください。", ["行いて","行って","行きて"], 1, "行く has an exceptional て form."),
      q("写真を（　）ください。", ["見て","見って","見るて"], 0, "見る drops る before て."),
    ],
  },
  {
    id: 'ongoing', mark: '今', title: 'Describe actions in progress', pattern: 'Verb て form + います',
    explanation: "Attach います to the て form to show an action in progress. 今 helps place the action right now. With a change like opening a window, the same pattern can describe the resulting state. 窓が開いています means the window is open.",
    examples: [["今本を読んでいます。","Ima hon o yonde imasu.","I am reading a book now."],["妹は音楽を聞いています。","Imōto wa ongaku o kiite imasu.","My younger sister is listening to music."]],
    build: ["今","本を","読んでいます"], meaning: "I am reading a book now.",
    quiz: [
      q("今、雨が（　）います。", ["降る","降り","降って"], 2, "降る becomes 降って before います."),
      q("今、昼ご飯を食べて（　）。 I am eating.", ["います","ください","あります"], 0, "います completes the ongoing action."),
      q("今、何を（　）いますか。", ["する","して","し"], 1, "する becomes して."),
      q("窓が開いています。 What is the situation?", ["Closed","Locked","Open"], 2, "開いている describes the resulting open state."),
    ],
  },
  {
    id: 'desire', mark: 'たい', title: 'Express what you want to do', pattern: 'Verb stem + たいです',
    explanation: "Remove ます and add たいです to express your own wish. Treat たい like an い adjective. たくない means do not want to and たかった means wanted to. Ask a friend with たいですか instead of guessing what they feel.",
    examples: [["京都に行きたいです。","Kyōto ni ikitai desu.","I want to go to Kyoto."],["今日は泳ぎたくないです。","Kyō wa oyogitakunai desu.","I do not want to swim today."]],
    build: ["京都に","行き","たいです"], meaning: "I want to go to Kyoto.",
    quiz: [
      q("日本語を（　）たいです。", ["話す","話して","話し"], 2, "Remove ます from 話します."),
      q("何を食べ（　）ですか。 What do you want?", ["たく","たい","た"], 1, "Add たい to the stem 食べ."),
      q("今は帰り（　）です。 I do not want to leave.", ["たいない","たくない","たいじゃない"], 1, "たい becomes たくない in the negative."),
      q("子どもの時、先生になり（　）です。 I wanted to.", ["たかった","たいでした","たくでした"], 0, "Past tense changes たい to たかった."),
    ],
  },
  {
    id: 'experience', mark: '経験', title: 'Talk about experience', pattern: 'Verb た form + ことがあります',
    explanation: "To form the plain past, change final て to た and で to だ in the て form. 行って becomes 行った and 読んで becomes 読んだ. Add ことがあります for an experience at some point in your life. Use a simple past verb for a specific event yesterday.",
    examples: [["日本へ行ったことがあります。","Nihon e itta koto ga arimasu.","I have been to Japan."],["納豆を食べたことがありません。","Nattō o tabeta koto ga arimasen.","I have never eaten natto."]],
    build: ["日本へ","行った","ことがあります"], meaning: "I have been to Japan.",
    quiz: [
      q("富士山に（　）ことがあります。", ["登った","登り","登って"], 0, "登って becomes 登った for a past experience."),
      q("この本を（　）ことがありますか。", ["読んで","読んだ","読み"], 1, "読んで changes to 読んだ."),
      q("一度も見たことが（　）。", ["あります","います","ありません"], 2, "一度も with a negative means never."),
      q("昨日初めて京都に（　）。 State one event.", ["行きました","行きたいです","行っています"], 0, "A specific completed trip takes the simple past."),
    ],
  },
  {
    id: 'sequence', mark: '後', title: 'Order two actions', pattern: 'Vる 前に／Vた 後で',
    explanation: "Use dictionary form before 前に even if the whole sentence describes yesterday. Before 後で use plain past because that action is already complete when the next starts. A noun connects with の, as in 食事の後で.",
    examples: [["寝る前に歯を磨きます。","Neru mae ni ha o migakimasu.","I brush my teeth before going to bed."],["仕事が終わった後で電話します。","Shigoto ga owatta ato de denwa shimasu.","I will call after work ends."]],
    build: ["寝る","前に","歯を磨きます"], meaning: "I brush my teeth before going to bed.",
    quiz: [
      q("昨日、（　）前に宿題をしました。", ["寝た","寝る","寝て"], 1, "前に takes dictionary form even in past narration."),
      q("ご飯を（　）後で散歩します。", ["食べた","食べる","食べて"], 0, "Use the plain past before 後で."),
      q("授業（　）前に水を飲みます。", ["の","を","へ"], 0, "授業 is a noun and connects with の."),
      q("映画を見た後で食べます。 Which happens first?", ["食事","同時","映画"], 2, "The film finishes before the meal."),
    ],
  },
  {
    id: 'simultaneous', mark: '両', title: 'Do two things at once', pattern: 'Verb stem + ながら',
    explanation: "Take the ます stem of the background action and attach ながら. Put the main action last and give it the tense. Both actions normally have the same actor. To say what you did after finishing something, choose 後で instead.",
    examples: [["音楽を聞きながら勉強します。","Ongaku o kikinagara benkyō shimasu.","I study while listening to music."],["お茶を飲みながら話しました。","Ocha o nominagara hanashimashita.","We talked over tea."]],
    build: ["音楽を","聞きながら","勉強します"], meaning: "I study while listening to music.",
    quiz: [
      q("テレビを（　）ながら食べます。", ["見る","見","見て"], 1, "見る has the stem 見."),
      q("歌を（　）ながら歩きます。", ["歌う","歌って","歌い"], 2, "Drop ます from 歌います."),
      q("歩きながら話しました。 Main action?", ["話す","歩く","走る"], 0, "The last verb gives the main activity."),
      q("ラジオを聞きながら料理を（　）。 Yesterday", ["します","しました","しよう"], 1, "The final verb carries past tense."),
    ],
  },
  {
    id: 'ability', mark: '可', title: 'Say what you can do', pattern: 'Potential verb + ます',
    explanation: "For group one verbs move the last sound from the u row to the e row and add る. 読む becomes 読める. Group two verbs replace る with られる, as in 食べられる. The exceptions are できる and 来られる (こられる). The thing you can handle often takes が.",
    examples: [["漢字が少し読めます。","Kanji ga sukoshi yomemasu.","I can read a little kanji."],["辛い物が食べられません。","Karai mono ga taberaremasen.","I cannot eat spicy food."]],
    build: ["漢字が","少し","読めます"], meaning: "I can read a little kanji.",
    quiz: [
      q("泳ぐ → can swim", ["泳がる","泳げる","泳いで"], 1, "ぐ moves to げ and takes る."),
      q("見る → can watch", ["見られる","見せる","見た"], 0, "Use the standard group two form 見られる."),
      q("日本語で料理の説明が（　）。 I can explain.", ["できます","します","ありました"], 0, "する has the potential form できる."),
      q("明日ここに（　）か。 Can you come?", ["来ました","来て","来られます"], 2, "来られます is read koraremasu."),
    ],
  },
  {
    id: 'obligation', mark: '義', title: 'Express obligations', pattern: 'Vない → Vなければなりません',
    explanation: "For group one negatives, move the last u sound to the a row and add ない. 買う becomes 買わない. For group two, replace る with ない. Remember しない and 来ない (こない). Replace ない with なければなりません for a requirement. なくてもいい means there is no obligation.",
    examples: [["明日早く起きなければなりません。","Ashita hayaku okinakereba narimasen.","I must get up early tomorrow."],["今日は来なくてもいいです。","Kyō wa konakute mo ii desu.","You do not have to come today."]],
    build: ["明日","早く","起きなければなりません"], meaning: "I must get up early tomorrow.",
    quiz: [
      q("薬を（　）なければなりません。", ["飲み","飲む","飲ま"], 2, "Start with 飲まない and remove ない."),
      q("宿題を（　）なければなりません。", ["し","する","して"], 0, "する becomes しない."),
      q("買う → plain negative", ["買あない","買わない","買いない"], 1, "Final う changes to わ before ない."),
      q("行かなくてもいいです。 What does this mean?", ["Required","Forbidden","Optional"], 2, "なくてもいい removes the obligation."),
    ],
  },
  {
    id: 'advice', mark: '方', title: 'Give advice', pattern: 'Vた／Vない + ほうがいい',
    explanation: "For positive advice, use the plain past even when suggesting a future action. For a warning, use the plain negative. ほう literally refers to a side or option. This pattern sounds direct, so reserve it for situations where advice is welcome.",
    examples: [["早く寝たほうがいいです。","Hayaku neta hō ga ii desu.","You should go to bed early."],["無理をしないほうがいいです。","Muri o shinai hō ga ii desu.","You should avoid pushing yourself too hard."]],
    build: ["早く","寝た","ほうがいいです"], meaning: "You should go to bed early.",
    quiz: [
      q("少し（　）ほうがいいです。 Suggest rest.", ["休んだ","休み","休んで"], 0, "休んだ is the plain past of 休む."),
      q("夜はコーヒーを（　）ほうがいいです。 Advise against it.", ["飲んだ","飲み","飲まない"], 2, "Negative advice takes 飲まない."),
      q("先生に（　）ほうがいいです。 Suggest asking.", ["聞いて","聞き","聞いた"], 2, "聞く becomes 聞いた."),
      q("歩いたほうがいいです。 What is this?", ["Experience","Advice","Permission"], 1, "ほうがいい recommends an option."),
    ],
  },
  {
    id: 'appearance', mark: '様', title: 'Describe how things look', pattern: 'Verb stem／adjective stem + そうです',
    explanation: "Use the verb stem when something looks likely to happen. For an い adjective, drop the last い. For a な adjective, use the stem without な. The irregular form of いい is よさそう. Compare おいしそう (looks delicious) with おいしいそう (I hear it is delicious).",
    examples: [["雨が降りそうです。","Ame ga furisō desu.","It looks like rain."],["このケーキはおいしそうです。","Kono kēki wa oishisō desu.","This cake looks delicious."]],
    build: ["雨が","降り","そうです"], meaning: "It looks like rain.",
    quiz: [
      q("コップが（　）そうです。 It looks about to fall.", ["落ち","落ちる","落ちた"], 0, "Use the stem 落ち for visual prediction."),
      q("（　）そうですね。 It looks good.", ["いい","よさ","よい"], 1, "いい changes to よさ before そう."),
      q("あの人は（　）そうです。 Looks well.", ["元気な","元気だ","元気"], 2, "Use the な adjective stem without な."),
      q("楽しそうです。 What does the speaker express?", ["Appearance","Hearsay","Obligation"], 0, "楽しい loses its final い for appearance."),
    ],
  },
  {
    id: 'hearsay', mark: '伝', title: 'Report what you heard', pattern: 'Plain clause + そうです',
    explanation: "To pass on information, attach そうです to a complete plain statement. Keep final い on adjectives and add だ after affirmative present nouns or な adjectives. Mark the source with によると. This pattern reports someone else's information.",
    examples: [["明日は雨だそうです。","Ashita wa ame da sō desu.","I hear it will rain tomorrow."],["田中さんはもう帰ったそうです。","Tanaka-san wa mō kaetta sō desu.","I hear Tanaka has already gone home."]],
    build: ["明日は","雨だ","そうです"], meaning: "I hear it will rain tomorrow.",
    quiz: [
      q("ニュースによると明日は（　）そうです。 Report cold weather.", ["寒い","寒","寒く"], 0, "Keep 寒い for hearsay."),
      q("来週、友達が（　）そうです。 I hear they will come.", ["来","来て","来る"], 2, "Keep the dictionary form of 来る."),
      q("山田さんは（　）そうです。 I hear he is a student.", ["学生な","学生の","学生だ"], 2, "An affirmative noun needs plain だ."),
      q("雨が降るそうです。 What is the source?", ["Appearance","Report","Request"], 1, "降る is a complete plain verb, unlike the stem 降り."),
    ],
  },
  {
    id: 'condition', mark: '時', title: 'Set a condition', pattern: 'Plain past + ら',
    explanation: "Add ら to a plain past form. Depending on context, たら means if or when. The second action happens once the condition is met. With nouns and な adjectives use だったら. For a negative condition use なかったら.",
    examples: [["駅に着いたら電話してください。","Eki ni tsuitara denwa shite kudasai.","Please call when you reach the station."],["雨だったら行きません。","Ame dattara ikimasen.","If it rains, I will not go."]],
    build: ["駅に","着いたら","電話してください"], meaning: "Please call when you reach the station.",
    quiz: [
      q("家に（　）ら、手を洗います。", ["帰る","帰った","帰って"], 1, "帰った plus ら gives when I get home."),
      q("時間が（　）ら、映画を見ましょう。 If we have time", ["ある","あり","あった"], 2, "ある becomes あった before ら."),
      q("明日（　）、手伝ってください。 If free", ["暇だったら","暇だら","暇で"], 0, "暇 is a な adjective so use だったら."),
      q("分からなかったら聞いてください。 When should you ask?", ["When finished","When unsure","Never"], 1, "なかったら makes a negative condition."),
    ],
  },
  {
    id: 'purpose', mark: '為', title: 'Explain your purpose', pattern: 'Vる／noun の + ために',
    explanation: "Put a goal you intend to achieve before ために and your action after it. Use a dictionary verb or connect a noun with の. For an ability you hope to develop, ように is often more natural, as in 読めるように練習します.",
    examples: [["留学するために貯金しています。","Ryūgaku suru tame ni chokin shite imasu.","I am saving to study abroad."],["健康のために歩きます。","Kenkō no tame ni arukimasu.","I walk for my health."]],
    build: ["留学する","ために","貯金しています"], meaning: "I am saving to study abroad.",
    quiz: [
      q("日本で（　）ために日本語を勉強します。", ["働き","働いて","働く"], 2, "The goal takes dictionary form."),
      q("家族（　）ために働きます。", ["が","の","へ"], 1, "A noun connects with の."),
      q("試験に合格するために毎日勉強します。 Goal?", ["勉強","合格","毎日"], 1, "The goal comes before ために."),
      q("切符を（　）ために駅へ行きます。", ["買う","買い","買って"], 0, "The intended purchase takes 買う."),
    ],
  },
  {
    id: 'contrast', mark: '逆', title: 'Show an unexpected result', pattern: 'Plain clause + のに',
    explanation: "Use のに when a result goes against expectations. Often the speaker feels surprised or disappointed. With present affirmative nouns and な adjectives, use なのに. Compare a neutral contrast with が to the surprise expressed by のに.",
    examples: [["勉強したのに忘れました。","Benkyō shita noni wasuremashita.","I studied but still forgot."],["日曜日なのに忙しいです。","Nichiyōbi nanoni isogashii desu.","It is Sunday and yet I am busy."]],
    build: ["勉強した","のに","忘れました"], meaning: "I studied but still forgot.",
    quiz: [
      q("安い（　）、誰も買いません。 Unexpected result", ["ために","ながら","のに"], 2, "Low price normally encourages buying."),
      q("便利（　）、あまり使いません。", ["なのに","だのに","のに"], 0, "便利 requires な before のに."),
      q("約束（　）、来ませんでした。 Despite promising", ["しながら","したのに","するために"], 1, "したのに contrasts a past promise with absence."),
      q("雪が降っているのに暑いです。 What is unexpected?", ["Snowfall","Winter","Heat"], 2, "The result after のに contradicts expectations."),
    ],
  },
  {
    id: 'decision', mark: '決', title: 'Decide or announce plans', pattern: 'Vる／Vない + ことにする／なる',
    explanation: "Use ことにする when you make a decision. Use ことになる when you describe an arrangement or outcome without emphasising who chose it. Put a plain negative before こと to decide against an action. The final verb tells us when the decision happened.",
    examples: [["毎朝走ることにしました。","Maiasa hashiru koto ni shimashita.","I decided to run every morning."],["来月転勤することになりました。","Raigetsu tenkin suru koto ni narimashita.","It has been arranged that I will transfer next month."]],
    build: ["毎朝","走る","ことにしました"], meaning: "I decided to run every morning.",
    quiz: [
      q("自分で決めました。留学することに（　）。", ["なります","あります","しました"], 2, "自分で決めました stresses a personal decision."),
      q("会議は中止することに（　）。 Report the arrangement.", ["ありました","なりました","いました"], 1, "なる presents an arranged outcome."),
      q("夜は（　）ことにしました。 I decided not to eat.", ["食べなく","食べない","食べて"], 1, "The negative action takes plain ない."),
      q("歩くことにしました。 What happened?", ["Decision","Permission","Experience"], 0, "ことにしました reports a choice."),
    ],
  },
]

export const n5Length = grammar.findIndex(item => item.id === 'experience')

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
