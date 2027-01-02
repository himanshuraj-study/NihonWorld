export type StoryQuestion = {
  prompt: string
  choices: [string, string, string]
  correct: number
  line: number
  why: string
}

export type Story = {
  level?: 'N5' | 'N4'
  roles?: [string, string]
  id: string
  title: string
  mark: string
  lines: [string, string][]
  words: [string, string, string][]
  questions: StoryQuestion[]
}

// Attach kana to the preceding kanji group. Keep okurigana in the main text.
export function readingParts(line: string) {
  return line.split(/(\p{Script=Han}+\[[ぁ-ゖー]+\])/u).filter(Boolean).map(part => {
    const [text, reading] = part.split('[')
    return { text, reading: reading?.slice(0, -1) }
  })
}

export function missed(items: StoryQuestion[], answers: number[]) {
  return items.filter((item, i) => answers[i] !== item.correct)
}

export const stories: Story[] = [
  {
    id: 'breakfast', mark: '朝', title: 'Breakfast for two',
    lines: [
      ['毎朝[まいあさ]、わたしは七時[しちじ]に起[お]きます。', 'Every morning I get up at seven.'],
      ['今日[きょう]は日曜日[にちようび]です。', 'Today is Sunday.'],
      ['父[ちち]といっしょにパンを焼[や]きます。', 'I toast bread with my dad.'],
      ['父[ちち]はコーヒーを飲[の]みます。', 'Dad drinks coffee.'],
      ['わたしは温[あたた]かい牛乳[ぎゅうにゅう]を飲[の]みます。', 'I drink warm milk.'],
    ],
    words: [['毎朝','まいあさ','every morning'],['起きます','おきます','get up'],['父','ちち','my father'],['焼きます','やきます','bake or toast'],['牛乳','ぎゅうにゅう','milk']],
    questions: [
      { prompt:'When does the narrator get up?', choices:['At six','At seven','At eight'], correct:1, line:0, why:'七時 means seven o’clock. に marks the time.' },
      { prompt:'What day is it?', choices:['Sunday','Monday','Saturday'], correct:0, line:1, why:'日曜日 means Sunday.' },
      { prompt:'Who helps make the toast?', choices:['A friend','The narrator’s mother','The narrator’s father'], correct:2, line:2, why:'父 means my father. といっしょに means together with.' },
      { prompt:'What does the narrator drink?', choices:['Coffee','Warm milk','Cold milk'], correct:1, line:4, why:'わたしは switches the topic back to the narrator. 温かい means warm.' },
    ],
  },
  {
    id: 'umbrella', mark: '雨', title: 'A rainy afternoon',
    lines: [
      ['学校[がっこう]を出[で]ると、雨[あめ]が降[ふ]っていました。', 'When I left school, it was raining.'],
      ['わたしは傘[かさ]を家[いえ]に忘[わす]れました。', 'I had left my umbrella at home.'],
      ['友達[ともだち]のゆきさんが「いっしょに帰[かえ]ろう」と言[い]いました。', 'My friend Yuki said, “Let’s go home together.”'],
      ['二人[ふたり]でゆきさんの青[あお]い傘[かさ]に入[はい]りました。', 'We shared Yuki’s blue umbrella.'],
      ['駅[えき]に着[つ]くと、雨[あめ]がやみました。', 'When we got to the station, the rain stopped.'],
    ],
    words: [['雨','あめ','rain'],['傘','かさ','umbrella'],['忘れました','わすれました','forgot'],['二人','ふたり','two people'],['駅','えき','station']],
    questions: [
      { prompt:'Where does the story begin?', choices:['At school','At the station','At home'], correct:0, line:0, why:'学校を出る means to leave school.' },
      { prompt:'Why does the narrator need help?', choices:['The train left','The umbrella broke','The umbrella is at home'], correct:2, line:1, why:'家に tells us where the umbrella was left.' },
      { prompt:'Whose umbrella do they use?', choices:['A teacher’s','Yuki’s','The narrator’s'], correct:1, line:3, why:'の links Yuki to the blue umbrella.' },
      { prompt:'What happens at the station?', choices:['The rain stops','It starts raining','They buy an umbrella'], correct:0, line:4, why:'雨がやみました means the rain stopped.' },
    ],
  },
  {
    id: 'picnic', mark: '花', title: 'Under the cherry trees',
    lines: [
      ['土曜日[どようび]に妹[いもうと]と公園[こうえん]へ行[い]きました。', 'On Saturday I went to the park with my younger sister.'],
      ['桜[さくら]の木[き]の下[した]でお弁当[べんとう]を食[た]べました。', 'We ate our packed lunches under a cherry tree.'],
      ['妹[いもうと]は写真[しゃしん]を撮[と]りたかったのですが、カメラがありません。', 'My sister wanted to take a picture, but she didn’t have a camera.'],
      ['そこで、わたしのスマホを貸[か]しました。', 'So I lent her my phone.'],
      ['妹[いもうと]は桜[さくら]ではなく、木[き]の上[うえ]の猫[ねこ]を撮[と]りました。', 'She photographed the cat in the tree instead of the cherry blossoms.'],
    ],
    words: [['妹','いもうと','younger sister'],['公園','こうえん','park'],['桜','さくら','cherry tree or blossoms'],['写真','しゃしん','photograph'],['貸しました','かしました','lent']],
    questions: [
      { prompt:'Who went to the park with the narrator?', choices:['An older sister','A younger brother','A younger sister'], correct:2, line:0, why:'妹 means younger sister. と means with here.' },
      { prompt:'Where did they eat?', choices:['Under a cherry tree','At home','At a café'], correct:0, line:1, why:'木の下 means under a tree. で marks where they ate.' },
      { prompt:'What did the narrator lend?', choices:['A camera','A phone','A lunch box'], correct:1, line:3, why:'スマホ is short for smartphone. 貸しました means lent.' },
      { prompt:'What was in the photo?', choices:['The lunch','The blossoms','A cat'], correct:2, line:4, why:'桜ではなく rules out the blossoms. 猫を marks the cat as the subject of the photo.' },
    ],
  },
  {
    id: "bakery", mark: "円", title: "Two loaves, please", level: "N5", roles: ["Customer","Baker"],
    lines: [
      ["すみません、このパンはいくらですか。","Excuse me, how much is this bread?"],
      ["一[ひと]つ百円[ひゃくえん]です。","It’s 100 yen each."],
      ["じゃあ、二[ふた]つください。","Then two, please."],
      ["袋[ふくろ]は要[い]りますか。","Do you need a bag?"],
      ["いいえ、かばんがあります。","No, I have a bag."],
      ["全部[ぜんぶ]で二百円[にひゃくえん]です。","That comes to 200 yen."],
    ],
    words: [["一つ","ひとつ","one item"],["二つ","ふたつ","two items"],["袋","ふくろ","bag"],["要ります","いります","need"],["全部で","ぜんぶで","in total"]],
    questions: [
      {"prompt":"What is being sold?","choices":["Milk","Bread","Rice"],"correct":1,"line":0,"why":"パン means bread. この points to the one nearby."},
      {"prompt":"What does one cost?","choices":["200 yen","20 yen","100 yen"],"correct":2,"line":1,"why":"一つ sets the price per item."},
      {"prompt":"Why decline a bag?","choices":["They have one","They forgot money","They want a box"],"correct":0,"line":4,"why":"かばんがあります means the customer already has a bag."},
      {"prompt":"What is the total?","choices":["100 yen","200 yen","300 yen"],"correct":1,"line":5,"why":"全部で signals the total for both items."},
    ],
  },
  {
    id: "library", mark: "本", title: "The missing book", level: "N5",
    lines: [
      ["夜[よる]、本[ほん]を読[よ]みたいです。","Tonight I want to read a book."],
      ["でも、机[つくえ]の上[うえ]に本[ほん]がありません。","But the book isn’t on the desk."],
      ["かばんの中[なか]にもありません。","It isn’t in my bag either."],
      ["妹[いもうと]が「ベッドの下[した]を見[み]て」と言[い]います。","My sister says, “Look under the bed.”"],
      ["そこに本[ほん]がありました。","There was the book!"],
      ["妹[いもうと]といっしょに読[よ]みます。","I’ll read it with my sister."],
    ],
    words: [["夜","よる","night"],["読みたい","よみたい","want to read"],["机","つくえ","desk"],["妹","いもうと","younger sister"],["下","した","under"]],
    questions: [
      {"prompt":"When does the narrator want to read?","choices":["At noon","In the morning","At night"],"correct":2,"line":0,"why":"夜 sets the scene at night."},
      {"prompt":"What does も tell us about the bag?","choices":["The book is missing there too","The bag is missing","There are two books"],"correct":0,"line":2,"why":"も adds another place to the negative search."},
      {"prompt":"Who gives a hint?","choices":["A teacher","A younger sister","A friend"],"correct":1,"line":3,"why":"妹 is the person speaking before the quote."},
      {"prompt":"Where is the book found?","choices":["Under the bed","On the desk","Inside the bag"],"correct":0,"line":4,"why":"そこ refers back to ベッドの下 in the previous line."},
    ],
  },
  {
    id: "train", mark: "駅", title: "A trip to the zoo", level: "N5", roles: ["Visitor","Station staff"],
    lines: [
      ["動物園[どうぶつえん]に行[い]きたいです。","I’d like to go to the zoo."],
      ["次[つぎ]の電車[でんしゃ]に乗[の]ってください。","Please take the next train."],
      ["何時[なんじ]に出[で]ますか。","What time does it leave?"],
      ["十時半[じゅうじはん]です。北駅[きたえき]で降[お]りてください。","At ten thirty. Get off at Kita Station."],
      ["駅[えき]からバスに乗[の]りますか。","Do I take a bus from the station?"],
      ["いいえ、歩[ある]いて五分[ごふん]です。","No, it’s a five-minute walk."],
    ],
    words: [["動物園","どうぶつえん","zoo"],["次","つぎ","next"],["乗って","のって","board (乗る)"],["降りて","おりて","get off (降りる)"],["歩いて","あるいて","on foot"]],
    questions: [
      {"prompt":"Where is the visitor heading?","choices":["Zoo","Museum","Park"],"correct":0,"line":0,"why":"動物園 is the destination before に."},
      {"prompt":"Which train should they board?","choices":["The last train","The next train","The first train tomorrow"],"correct":1,"line":1,"why":"次の means next."},
      {"prompt":"When does it leave?","choices":["10:00","5:10","10:30"],"correct":2,"line":3,"why":"半 adds half an hour."},
      {"prompt":"How do they finish the trip?","choices":["Take a bus","Take another train","Walk five minutes"],"correct":2,"line":5,"why":"いいえ rejects the bus and 歩いて means on foot."},
    ],
  },
  {
    id: "parcel", mark: "箱", title: "A change of address", level: "N4", roles: ["Caller","Delivery staff"],
    lines: [
      ["荷物[にもつ]の届[とど]け先[さき]を変[か]えたいんですが。","I’d like to change the delivery address."],
      ["もう出発[しゅっぱつ]したので、今日[きょう]は変更[へんこう]できません。","It’s already gone out, so we can’t change it today."],
      ["では、明日[あした]の午前中[ごぜんちゅう]に会社[かいしゃ]に届[とど]けてもらえますか。","Could you deliver it to my office tomorrow morning?"],
      ["会社[かいしゃ]なら、午後[ごご]二時[にじ]からになります。","For the office, delivery starts at 2 pm."],
      ["三時[さんじ]から会議[かいぎ]があるので、その前[まえ]にお願[ねが]いします。","I have a meeting from three, so before that, please."],
      ["では、二時[にじ]から三時[さんじ]の間[あいだ]に伺[うかが]います。","Then we’ll come between two and three."],
    ],
    words: [["荷物","にもつ","parcel"],["届け先","とどけさき","delivery address"],["変更","へんこう","change"],["午前中","ごぜんちゅう","during the morning"],["伺います","うかがいます","visit, humbly"]],
    questions: [
      {"prompt":"Why is today impossible?","choices":["The office is closed","The parcel has left","It is a holiday"],"correct":1,"line":1,"why":"ので links the departure to the restriction."},
      {"prompt":"Where is delivery requested?","choices":["The office","Home","The station"],"correct":0,"line":2,"why":"会社に marks the requested destination."},
      {"prompt":"Why does the caller need it before three?","choices":["A train leaves","Work ends","A meeting starts"],"correct":2,"line":4,"why":"三時から marks the start of the meeting."},
      {"prompt":"Which time fits the agreement?","choices":["2:30 pm tomorrow","10 am tomorrow","3:30 pm today"],"correct":0,"line":5,"why":"間 means between the two agreed times."},
    ],
  },
  {
    id: "garden", mark: "庭", title: "The rooftop garden", level: "N4",
    lines: [
      ["去年[きょねん]まで、学校[がっこう]の屋上[おくじょう]には何[なに]もありませんでした。","Until last year, there was nothing on our school roof."],
      ["今年[ことし]の春[はる]から、クラスで野菜[やさい]を育[そだ]てています。","Since this spring, our class has been growing vegetables."],
      ["初[はじ]めは先生[せんせい]が毎朝[まいあさ]水[みず]をやっていました。","At first the teacher watered them every morning."],
      ["先生[せんせい]が忙[いそが]しそうだったので、みんなで手伝[てつだ]うことにしました。","The teacher looked busy, so we all decided to help."],
      ["今[いま]は二人[ふたり]ずつ、授業[じゅぎょう]の前[まえ]に水[みず]をやっています。","Now we water them in pairs before class."],
      ["来週[らいしゅう]、初[はじ]めて取[と]れたトマトでスープを作[つく]る予定[よてい]です。","Next week we plan to make soup with our first tomatoes."],
    ],
    words: [["屋上","おくじょう","rooftop"],["育てています","そだてています","grow or raise (育てる)"],["水をやっています","みずをやっています","water a plant (水をやる)"],["二人ずつ","ふたりずつ","two at a time"],["予定","よてい","plan"]],
    questions: [
      {"prompt":"When did growing start?","choices":["Last spring","Next week","This spring"],"correct":2,"line":1,"why":"春から gives the starting season."},
      {"prompt":"What prompted the change?","choices":["Plants died","The teacher seemed busy","School closed"],"correct":1,"line":3,"why":"忙しそう describes an impression of being busy."},
      {"prompt":"How is watering organised now?","choices":["Teacher after class","Pairs before class","Pairs at lunch"],"correct":1,"line":4,"why":"ずつ divides the class into pairs. 前 places the task before lessons."},
      {"prompt":"What will happen next week?","choices":["Cooking soup","Buying tomatoes","Planting seeds"],"correct":0,"line":5,"why":"作る予定 describes a future plan."},
    ],
  },
  {
    id: "cinema", mark: "映", title: "The last two seats", level: "N4", roles: ["Customer","Clerk"],
    lines: [
      ["七時[しちじ]の映画[えいが]の切符[きっぷ]を二枚[にまい]お願[ねが]いします。","Two tickets for the seven o’clock film, please."],
      ["二席[にせき]だけ残[のこ]っていますが、隣[となり]には座[すわ]れません。","Only two seats remain and you can’t sit together."],
      ["小[ちい]さい子[こ]どもと見[み]るので、離[はな]れた席[せき]は困[こま]ります。","I’m watching with a small child, so separate seats are a problem."],
      ["八時[はちじ]の映画[えいが]なら、一番[いちばん]後[うし]ろに並[なら]んで座[すわ]れますよ。","For the eight o’clock show you can sit together in the back row."],
      ["それにします。子[こ]どもの切符[きっぷ]はいくらですか。","We’ll take that one. How much is a child’s ticket?"],
      ["大人[おとな]は千六百円[せんろっぴゃくえん]で、子[こ]どもはその半分[はんぶん]です。","Adults pay 1,600 yen and children pay half that."],
    ],
    words: [["切符","きっぷ","ticket"],["隣","となり","next to"],["離れた","はなれた","separate"],["並んで","ならんで","side by side"],["半分","はんぶん","half"]],
    questions: [
      {"prompt":"What is wrong with the first showing?","choices":["Seats are separate","It is sold out","It is too expensive"],"correct":0,"line":1,"why":"Two seats remain but 隣には座れません rules out sitting together."},
      {"prompt":"Who is coming along?","choices":["A colleague","A parent","A young child"],"correct":2,"line":2,"why":"子どもと identifies the companion."},
      {"prompt":"Which showing is chosen?","choices":["Seven o’clock","Eight o’clock","Six o’clock"],"correct":1,"line":4,"why":"それ accepts the clerk’s alternative in line four."},
      {"prompt":"How much for the child?","choices":["1,600 yen","400 yen","800 yen"],"correct":2,"line":5,"why":"半分 means half of 1,600."},
    ],
  },
  {
    id: "bike", mark: "輪", title: "A faster way home", level: "N4",
    lines: [
      ["駅[えき]から家[いえ]まで、いつも自転車[じてんしゃ]で帰[かえ]ります。","I usually cycle home from the station."],
      ["昨日[きのう]は自転車[じてんしゃ]が壊[こわ]れていたので、歩[ある]くことにしました。","Yesterday my bike was broken, so I decided to walk."],
      ["橋[はし]を渡[わた]ろうとしたら、工事中[こうじちゅう]で通[とお]れませんでした。","When I tried to cross the bridge, construction blocked the way."],
      ["近[ちか]くの店[みせ]の人[ひと]が、川[かわ]に沿[そ]って歩[ある]くと小[ちい]さい橋[はし]があると教[おし]えてくれました。","A nearby shopkeeper told me I could find a small bridge by walking along the river."],
      ["その道[みち]を使[つか]ったら、いつもの道[みち]を歩[ある]くより五分[ごふん]早[はや]く家[いえ]に着[つ]きました。","That route got me home five minutes faster than walking my usual route."],
      ["今度[こんど]は自転車[じてんしゃ]でも通[とお]ってみたいです。","Next time I’d like to try cycling that way too."],
    ],
    words: [["壊れていた","こわれていた","break down (壊れる)"],["橋","はし","bridge"],["工事中","こうじちゅう","under construction"],["沿って","そって","along"],["着きました","つきました","arrive (着く)"]],
    questions: [
      {"prompt":"Why walk yesterday?","choices":["Bad weather","Broken bike","No train"],"correct":1,"line":1,"why":"壊れていた describes the bike’s condition."},
      {"prompt":"Why seek another crossing?","choices":["Heavy rain","Roadworks","A lost key"],"correct":1,"line":2,"why":"工事中 explains why the bridge was blocked."},
      {"prompt":"Where did the shopkeeper suggest walking?","choices":["Behind the station","Through the park","Along the river"],"correct":2,"line":3,"why":"川に沿って means along the river."},
      {"prompt":"Which journeys are compared?","choices":["Two walking routes","Walking and cycling","Train and bicycle"],"correct":0,"line":4,"why":"歩くより compares the new route with walking the old one."},
    ],
  },
  {
    id: "festival", mark: "祭", title: "Lantern duty", level: "N4", roles: ["Mika","Ren"],
    lines: [
      ["明日[あした]のお祭[まつ]り、何時[なんじ]に行[い]くつもり？","When are you planning to go to the festival tomorrow?"],
      ["六時[ろくじ]に始[はじ]まるから、五時半[ごじはん]に行[い]こうと思[おも]ってる。","It starts at six, so I’m thinking of going at five thirty."],
      ["私[わたし]たちは、始[はじ]まる一時間前[いちじかんまえ]に集[あつ]まらなきゃいけないよ。","We have to meet an hour before it starts."],
      ["そうだった。提灯[ちょうちん]を飾[かざ]るんだったね。","Oh, right. We’re putting up lanterns."],
      ["うん。去年[きょねん]は暗[くら]くなってから始[はじ]めたので、大変[たいへん]だったよね。","Yes. Last year we started after dark, so it was tough."],
      ["じゃあ、四時半[よじはん]に家[いえ]を出[で]るよ。歩[ある]いて二十分[にじゅっぷん]だから、間[ま]に合[あ]うね。","Then I’ll leave home at four thirty. It’s a twenty-minute walk, so I’ll be on time."],
    ],
    words: [["祭り","まつり","festival"],["集まらなきゃ","あつまらなきゃ","gather (集まる)"],["提灯","ちょうちん","paper lantern"],["飾る","かざる","decorate"],["間に合う","まにあう","make it on time"]],
    questions: [
      {"prompt":"When does the festival start?","choices":["5 pm","5:30 pm","6 pm"],"correct":2,"line":1,"why":"六時に始まる gives the event time."},
      {"prompt":"When must the helpers meet?","choices":["5 pm","4 pm","5:30 pm"],"correct":0,"line":2,"why":"One hour before six is five. なきゃいけない expresses obligation."},
      {"prompt":"What made last year difficult?","choices":["Working after dark","Missing lanterns","A long walk"],"correct":0,"line":4,"why":"暗くなってから means after it got dark."},
      {"prompt":"How early will Ren arrive?","choices":["20 minutes","10 minutes","30 minutes"],"correct":1,"line":5,"why":"Leaving at 4:30 and walking twenty minutes gives 4:50, ten minutes before five."},
    ],
  },
  {
    id: "letter", mark: "便", title: "A letter from Kyoto", level: "N4",
    lines: [
      ["祖母[そぼ]は京都[きょうと]に住[す]んでいて、毎月[まいつき]手紙[てがみ]を送[おく]ってくれます。","My grandmother lives in Kyoto and sends me a letter every month."],
      ["私[わたし]はいつも電話[でんわ]で返事[へんじ]をしていました。","I always used to reply by phone."],
      ["先月[せんげつ]、祖母[そぼ]が「あなたの字[じ]が見[み]たい」と言[い]いました。","Last month she said she wanted to see my handwriting."],
      ["漢字[かんじ]を間違[まちが]えるのが心配[しんぱい]でしたが、辞書[じしょ]を使[つか]いながら手紙[てがみ]を書[か]きました。","I was worried about making kanji mistakes, but I wrote a letter with the help of a dictionary."],
      ["昨日[きのう]、祖母[そぼ]から電話[でんわ]がありました。","Yesterday my grandmother called."],
      ["「うれしくて、もう三回[さんかい]も読[よ]んだよ」と聞[き]いて、これからは私[わたし]も毎月[まいつき]書[か]こうと思[おも]いました。","When I heard her say, “I was so happy I’ve read it three times already,” I decided to write every month too."],
    ],
    words: [["祖母","そぼ","my grandmother"],["返事","へんじ","reply"],["字","じ","handwriting or character"],["心配","しんぱい","worry"],["辞書","じしょ","dictionary"]],
    questions: [
      {"prompt":"How did the writer usually respond?","choices":["By phone","By postcard","By email"],"correct":0,"line":1,"why":"いつも and していました describe an old habit."},
      {"prompt":"What prompted the letter?","choices":["A birthday","A school task","A request to see handwriting"],"correct":2,"line":2,"why":"字が見たい expresses the grandmother’s wish."},
      {"prompt":"How did the writer handle uncertainty?","choices":["Called a teacher","Used a dictionary","Avoided writing"],"correct":1,"line":3,"why":"使いながら means while using."},
      {"prompt":"What is the writer’s new plan?","choices":["Visit weekly","Write monthly","Read more novels"],"correct":1,"line":5,"why":"これからは signals a change and 毎月 sets its frequency."},
    ],
  },
]
