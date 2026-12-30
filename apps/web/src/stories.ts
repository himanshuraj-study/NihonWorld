export type StoryQuestion = {
  prompt: string
  choices: [string, string, string]
  correct: number
  line: number
  why: string
}

export type Story = {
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
]
