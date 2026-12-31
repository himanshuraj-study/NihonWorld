import type { StrokeKanji } from './StrokeOrder.tsx'

export type KanjiCard = {
  id: string; character: StrokeKanji; meaning: string; on: string; kun: string; strokes: number
  also: string; alsoKana: string; alsoGloss: string
  word: string; reading: string; gloss: string; example: string; exampleReading: string; translation: string
}

type Unit = { id: string; title: string; level: 'N5' | 'N4'; tip: string; cards: KanjiCard[] }

export const kanjiLessons: Unit[] = [
  {
    id: "nature", level: "N5", title: "Nature",
    tip: "Draw the three peaks of 山 and the three streams of 川. Cover the kanji and sketch each landscape again.",
    cards: [
      {"id": "mountain", "character": "山", "meaning": "mountain", "word": "火山", "reading": "かざん", "gloss": "volcano", "example": "あの火山はとても高いです。", "exampleReading": "あのかざんはとてもたかいです。", "translation": "That volcano is very tall.", "on": "サン", "kun": "やま", "strokes": 3, "also": "山", "alsoKana": "やま", "alsoGloss": "mountain"},
      {"id": "river", "character": "川", "meaning": "river", "word": "川", "reading": "かわ", "gloss": "river", "example": "川のそばを歩きます。", "exampleReading": "かわのそばをあるきます。", "translation": "I walk beside the river.", "on": "セン", "kun": "かわ", "strokes": 3, "also": "河川", "alsoKana": "かせん", "alsoGloss": "rivers"},
      {"id": "tree", "character": "木", "meaning": "tree", "word": "木", "reading": "き", "gloss": "tree", "example": "庭に大きな木があります。", "exampleReading": "にわにおおきなきがあります。", "translation": "There is a big tree in the garden.", "on": "モク", "kun": "き", "strokes": 4, "also": "木曜日", "alsoKana": "もくようび", "alsoGloss": "Thursday"},
      {"id": "water", "character": "水", "meaning": "water", "word": "水", "reading": "みず", "gloss": "water", "example": "朝、水を飲みます。", "exampleReading": "あさ、みずをのみます。", "translation": "I drink water in the morning.", "on": "スイ", "kun": "みず", "strokes": 4, "also": "水曜日", "alsoKana": "すいようび", "alsoGloss": "Wednesday"},
    ],
  },
  {
    id: "numbers", level: "N5", title: "Counting",
    tip: "Count the lines in 一, 二 and 三. Switch to 四つ よっつ for four objects. Compare 四時 よじ for four o’clock.",
    cards: [
      {"id": "one", "character": "一", "meaning": "one", "word": "一つ", "reading": "ひとつ", "gloss": "one item", "example": "りんごを一つください。", "exampleReading": "りんごをひとつください。", "translation": "One apple, please.", "on": "イチ", "kun": "ひとつ", "strokes": 1, "also": "一人", "alsoKana": "ひとり", "alsoGloss": "one person"},
      {"id": "two", "character": "二", "meaning": "two", "word": "二人", "reading": "ふたり", "gloss": "two people", "example": "友だちが二人来ます。", "exampleReading": "ともだちがふたりきます。", "translation": "Two friends are coming.", "on": "ニ", "kun": "ふたつ", "strokes": 2, "also": "二月", "alsoKana": "にがつ", "alsoGloss": "February"},
      {"id": "three", "character": "三", "meaning": "three", "word": "三時", "reading": "さんじ", "gloss": "three o’clock", "example": "三時に駅で会います。", "exampleReading": "さんじにえきであいます。", "translation": "We’ll meet at the station at three.", "on": "サン", "kun": "みっつ", "strokes": 3, "also": "三日", "alsoKana": "みっか", "alsoGloss": "third day"},
      {"id": "four", "character": "四", "meaning": "four", "word": "四つ", "reading": "よっつ", "gloss": "four items", "example": "箱が四つあります。", "exampleReading": "はこがよっつあります。", "translation": "There are four boxes.", "on": "シ", "kun": "よん", "strokes": 5, "also": "四月", "alsoKana": "しがつ", "alsoGloss": "April"},
    ],
  },
  {
    id: "calendar", level: "N5", title: "Days of the week",
    tip: "A weekday starts with an element. Keep 曜日 ようび fixed and replace the first character. 月 alone can mean moon.",
    cards: [
      {"id": "sun", "character": "日", "meaning": "sun / day", "word": "日曜日", "reading": "にちようび", "gloss": "Sunday", "example": "日曜日は家にいます。", "exampleReading": "にちようびはいえにいます。", "translation": "I’ll be at home on Sunday.", "on": "ニチ", "kun": "ひ", "strokes": 4, "also": "日", "alsoKana": "ひ", "alsoGloss": "day"},
      {"id": "moon", "character": "月", "meaning": "moon / month", "word": "月曜日", "reading": "げつようび", "gloss": "Monday", "example": "月曜日に学校へ行きます。", "exampleReading": "げつようびにがっこうへいきます。", "translation": "I go to school on Monday.", "on": "ゲツ", "kun": "つき", "strokes": 4, "also": "月", "alsoKana": "つき", "alsoGloss": "moon"},
      {"id": "fire", "character": "火", "meaning": "fire", "word": "火曜日", "reading": "かようび", "gloss": "Tuesday", "example": "火曜日に日本語を勉強します。", "exampleReading": "かようびににほんごをべんきょうします。", "translation": "I study Japanese on Tuesday.", "on": "カ", "kun": "ひ", "strokes": 4, "also": "火", "alsoKana": "ひ", "alsoGloss": "fire"},
      {"id": "gold", "character": "金", "meaning": "gold / money", "word": "金曜日", "reading": "きんようび", "gloss": "Friday", "example": "金曜日に映画を見ます。", "exampleReading": "きんようびにえいがをみます。", "translation": "I’ll watch a movie on Friday.", "on": "キン", "kun": "かね", "strokes": 8, "also": "お金", "alsoKana": "おかね", "alsoGloss": "money"},
    ],
  },
  {
    id: "people", level: "N5", title: "People and family",
    tip: "The two strokes of 人 lean together. In 日本人 the final 人 is じん. In 二人 it changes to り.",
    cards: [
      {"id": "person", "character": "人", "meaning": "person", "word": "日本人", "reading": "にほんじん", "gloss": "Japanese person", "example": "田中さんは日本人です。", "exampleReading": "たなかさんはにほんじんです。", "translation": "Tanaka is Japanese.", "on": "ジン", "kun": "ひと", "strokes": 2, "also": "人", "alsoKana": "ひと", "alsoGloss": "person"},
      {"id": "child", "character": "子", "meaning": "child", "word": "子ども", "reading": "こども", "gloss": "child", "example": "子どもが公園で遊んでいます。", "exampleReading": "こどもがこうえんであそんでいます。", "translation": "A child is playing in the park.", "on": "シ", "kun": "こ", "strokes": 3, "also": "女子", "alsoKana": "じょし", "alsoGloss": "girl"},
      {"id": "father", "character": "父", "meaning": "father", "word": "父", "reading": "ちち", "gloss": "my father", "example": "父は毎朝コーヒーを飲みます。", "exampleReading": "ちちはまいあさコーヒーをのみます。", "translation": "My father drinks coffee every morning.", "on": "フ", "kun": "ちち", "strokes": 4, "also": "お父さん", "alsoKana": "おとうさん", "alsoGloss": "father"},
      {"id": "mother", "character": "母", "meaning": "mother", "word": "母", "reading": "はは", "gloss": "my mother", "example": "母と買い物に行きます。", "exampleReading": "ははとかいものにいきます。", "translation": "I’m going shopping with my mother.", "on": "ボ", "kun": "はは", "strokes": 5, "also": "お母さん", "alsoKana": "おかあさん", "alsoGloss": "mother"},
    ],
  },
  {
    id: "town", level: "N5", title: "School and town",
    tip: "学 appears in both 学生 and 学校. Hear how がく becomes がっ before こう in 学校.",
    cards: [
      {"id": "study", "character": "学", "meaning": "study / learning", "word": "学生", "reading": "がくせい", "gloss": "student", "example": "私は学生です。", "exampleReading": "わたしはがくせいです。", "translation": "I’m a student.", "on": "ガク", "kun": "まなぶ", "strokes": 8, "also": "学ぶ", "alsoKana": "まなぶ", "alsoGloss": "to learn"},
      {"id": "school", "character": "校", "meaning": "school", "word": "学校", "reading": "がっこう", "gloss": "school", "example": "学校は駅の近くです。", "exampleReading": "がっこうはえきのちかくです。", "translation": "The school is near the station.", "on": "コウ", "kun": "", "strokes": 10, "also": "高校", "alsoKana": "こうこう", "alsoGloss": "high school"},
      {"id": "station", "character": "駅", "meaning": "station", "word": "駅", "reading": "えき", "gloss": "station", "example": "駅まで歩きます。", "exampleReading": "えきまであるきます。", "translation": "I’ll walk to the station.", "on": "エキ", "kun": "", "strokes": 14, "also": "駅前", "alsoKana": "えきまえ", "alsoGloss": "station area"},
      {"id": "shop", "character": "店", "meaning": "shop", "word": "店", "reading": "みせ", "gloss": "shop", "example": "この店でパンを買います。", "exampleReading": "このみせでパンをかいます。", "translation": "I’ll buy bread at this shop.", "on": "テン", "kun": "みせ", "strokes": 8, "also": "店員", "alsoKana": "てんいん", "alsoGloss": "shop assistant"},
    ],
  },
  {
    id: "actions", level: "N5", title: "Everyday actions",
    tip: "Change 食べる to 食べます and 飲む to 飲みます. Circle the kana that change and leave each kanji untouched.",
    cards: [
      {"id": "eat", "character": "食", "meaning": "eat", "word": "食べる", "reading": "たべる", "gloss": "to eat", "example": "朝ごはんを食べます。", "exampleReading": "あさごはんをたべます。", "translation": "I eat breakfast.", "on": "ショク", "kun": "たべる", "strokes": 9, "also": "食事", "alsoKana": "しょくじ", "alsoGloss": "meal"},
      {"id": "drink", "character": "飲", "meaning": "drink", "word": "飲む", "reading": "のむ", "gloss": "to drink", "example": "休み時間にお茶を飲みます。", "exampleReading": "やすみじかんにおちゃをのみます。", "translation": "I drink tea during the break.", "on": "イン", "kun": "のむ", "strokes": 12, "also": "飲み物", "alsoKana": "のみもの", "alsoGloss": "drink"},
      {"id": "see", "character": "見", "meaning": "see / watch", "word": "見る", "reading": "みる", "gloss": "to see or watch", "example": "夜、テレビを見ます。", "exampleReading": "よる、テレビをみます。", "translation": "I watch TV at night.", "on": "ケン", "kun": "みる", "strokes": 7, "also": "見学", "alsoKana": "けんがく", "alsoGloss": "study visit"},
      {"id": "go", "character": "行", "meaning": "go", "word": "行く", "reading": "いく", "gloss": "to go", "example": "明日、図書館へ行きます。", "exampleReading": "あした、としょかんへいきます。", "translation": "I’m going to the library tomorrow.", "on": "コウ", "kun": "いく", "strokes": 6, "also": "銀行", "alsoKana": "ぎんこう", "alsoGloss": "bank"},
    ],
  },
  {
    id: "unit07", level: "N5", title: "Counting objects",
    tip: "Picture 八 as two legs spreading apart. Hold one beat for the small っ in むっつ and やっつ.",
    cards: [
      {"character": "五", "word": "五つ", "reading": "いつつ", "gloss": "five things", "example": "りんごは五つ、みかんは六つです。", "exampleReading": "りんごはいつつ、みかんはむっつです。", "translation": "There are five apples and six mandarins.", "id": "kanjiaga", "meaning": "five", "on": "ゴ", "kun": "いつつ", "strokes": 4, "also": "五月", "alsoKana": "ごがつ", "alsoGloss": "May"},
      {"character": "六", "word": "六つ", "reading": "むっつ", "gloss": "six things", "example": "りんごは五つ、みかんは六つです。", "exampleReading": "りんごはいつつ、みかんはむっつです。", "translation": "There are five apples and six mandarins.", "id": "kanjiagb", "meaning": "six", "on": "ロク", "kun": "むっつ", "strokes": 4, "also": "六日", "alsoKana": "むいか", "alsoGloss": "sixth day"},
      {"character": "七", "word": "七つ", "reading": "ななつ", "gloss": "seven things", "example": "七つですか、八つですか。", "exampleReading": "ななつですか、やっつですか。", "translation": "Is it seven or eight?", "id": "kanjiagc", "meaning": "seven", "on": "シチ", "kun": "ななつ", "strokes": 2, "also": "七月", "alsoKana": "しちがつ", "alsoGloss": "July"},
      {"character": "八", "word": "八つ", "reading": "やっつ", "gloss": "eight things", "example": "七つですか、八つですか。", "exampleReading": "ななつですか、やっつですか。", "translation": "Is it seven or eight?", "id": "kanjiagd", "meaning": "eight", "on": "ハチ", "kun": "やっつ", "strokes": 2, "also": "八日", "alsoKana": "ようか", "alsoGloss": "eighth day"},
    ],
  },
  {
    id: "unit08", level: "N5", title: "Paying in yen",
    tip: "Read 九百 as きゅうひゃく. Compare 三百 さんびゃく and 六百 ろっぴゃく before reading a price.",
    cards: [
      {"character": "九", "word": "九", "reading": "きゅう", "gloss": "nine", "example": "九百円です。", "exampleReading": "きゅうひゃくえんです。", "translation": "It costs 900 yen.", "id": "kanjiaha", "meaning": "nine", "on": "キュウ", "kun": "ここのつ", "strokes": 2, "also": "九月", "alsoKana": "くがつ", "alsoGloss": "September"},
      {"character": "十", "word": "十", "reading": "じゅう", "gloss": "ten", "example": "あと十円ください。", "exampleReading": "あとじゅうえんください。", "translation": "Ten more yen, please.", "id": "kanjiahb", "meaning": "ten", "on": "ジュウ", "kun": "とお", "strokes": 2, "also": "十日", "alsoKana": "とおか", "alsoGloss": "tenth day"},
      {"character": "百", "word": "百", "reading": "ひゃく", "gloss": "hundred", "example": "九百円です。", "exampleReading": "きゅうひゃくえんです。", "translation": "It costs 900 yen.", "id": "kanjiahc", "meaning": "hundred", "on": "ヒャク", "kun": "", "strokes": 6, "also": "三百", "alsoKana": "さんびゃく", "alsoGloss": "three hundred"},
      {"character": "円", "word": "円", "reading": "えん", "gloss": "yen", "example": "九百円です。", "exampleReading": "きゅうひゃくえんです。", "translation": "It costs 900 yen.", "id": "kanjiahd", "meaning": "yen", "on": "エン", "kun": "まるい", "strokes": 4, "also": "円い", "alsoKana": "まるい", "alsoGloss": "round"},
    ],
  },
  {
    id: "unit09", level: "N5", title: "Large numbers",
    tip: "Group digits in fours. One 一万 is ten lots of 千. 本 looks like 木 with a line at its root.",
    cards: [
      {"character": "千", "word": "千", "reading": "せん", "gloss": "thousand", "example": "この本は千円です。", "exampleReading": "このほんはせんえんです。", "translation": "This book costs 1,000 yen.", "id": "kanjiaia", "meaning": "thousand", "on": "セン", "kun": "ち", "strokes": 3, "also": "三千", "alsoKana": "さんぜん", "alsoGloss": "three thousand"},
      {"character": "万", "word": "万", "reading": "まん", "gloss": "ten thousand", "example": "一万円で何をかいますか。", "exampleReading": "いちまんえんでなにをかいますか。", "translation": "What will you buy with 10,000 yen?", "id": "kanjiaib", "meaning": "ten thousand", "on": "マン", "kun": "", "strokes": 3, "also": "一万円", "alsoKana": "いちまんえん", "alsoGloss": "10,000 yen"},
      {"character": "何", "word": "何", "reading": "なに", "gloss": "what", "example": "一万円で何をかいますか。", "exampleReading": "いちまんえんでなにをかいますか。", "translation": "What will you buy with 10,000 yen?", "id": "kanjiaic", "meaning": "what", "on": "カ", "kun": "なに", "strokes": 7, "also": "何時", "alsoKana": "なんじ", "alsoGloss": "what time"},
      {"character": "本", "word": "本", "reading": "ほん", "gloss": "book", "example": "この本は千円です。", "exampleReading": "このほんはせんえんです。", "translation": "This book costs 1,000 yen.", "id": "kanjiaid", "meaning": "book", "on": "ホン", "kun": "もと", "strokes": 5, "also": "日本", "alsoKana": "にほん", "alsoGloss": "Japan"},
    ],
  },
  {
    id: "unit10", level: "N5", title: "Around a box",
    tip: "Draw a baseline. The small strokes in 上 sit above it and those in 下 hang below it.",
    cards: [
      {"character": "上", "word": "上", "reading": "うえ", "gloss": "above", "example": "はこの上と下をみます。", "exampleReading": "はこのうえとしたをみます。", "translation": "I check above and below the box.", "id": "kanjiaja", "meaning": "above", "on": "ジョウ", "kun": "うえ", "strokes": 3, "also": "上手", "alsoKana": "じょうず", "alsoGloss": "skilful"},
      {"character": "下", "word": "下", "reading": "した", "gloss": "below", "example": "はこの上と下をみます。", "exampleReading": "はこのうえとしたをみます。", "translation": "I check above and below the box.", "id": "kanjiajb", "meaning": "below", "on": "カ", "kun": "した", "strokes": 3, "also": "地下", "alsoKana": "ちか", "alsoGloss": "underground"},
      {"character": "中", "word": "中", "reading": "なか", "gloss": "inside", "example": "かぎは中ですか、外ですか。", "exampleReading": "かぎはなかですか、そとですか。", "translation": "Is the key inside or outside?", "id": "kanjiajc", "meaning": "inside", "on": "チュウ", "kun": "なか", "strokes": 4, "also": "中国", "alsoKana": "ちゅうごく", "alsoGloss": "China"},
      {"character": "外", "word": "外", "reading": "そと", "gloss": "outside", "example": "かぎは中ですか、外ですか。", "exampleReading": "かぎはなかですか、そとですか。", "translation": "Is the key inside or outside?", "id": "kanjiajd", "meaning": "outside", "on": "ガイ", "kun": "そと", "strokes": 5, "also": "外国", "alsoKana": "がいこく", "alsoGloss": "foreign country"},
    ],
  },
  {
    id: "unit11", level: "N5", title: "Which way?",
    tip: "左 holds 工 like a tool. 右 holds 口 like a mouth. Point as you say each direction.",
    cards: [
      {"character": "左", "word": "左", "reading": "ひだり", "gloss": "left", "example": "左にまがって、前をみます。", "exampleReading": "ひだりにまがって、まえをみます。", "translation": "I turn left and look ahead.", "id": "kanjiaka", "meaning": "left", "on": "サ", "kun": "ひだり", "strokes": 5, "also": "左手", "alsoKana": "ひだりて", "alsoGloss": "left hand"},
      {"character": "右", "word": "右", "reading": "みぎ", "gloss": "right", "example": "右をみてから、後ろをみます。", "exampleReading": "みぎをみてから、うしろをみます。", "translation": "I look right, then behind me.", "id": "kanjiakb", "meaning": "right", "on": "ウ", "kun": "みぎ", "strokes": 5, "also": "右手", "alsoKana": "みぎて", "alsoGloss": "right hand"},
      {"character": "前", "word": "前", "reading": "まえ", "gloss": "front", "example": "左にまがって、前をみます。", "exampleReading": "ひだりにまがって、まえをみます。", "translation": "I turn left and look ahead.", "id": "kanjiakc", "meaning": "before", "on": "ゼン", "kun": "まえ", "strokes": 9, "also": "午前", "alsoKana": "ごぜん", "alsoGloss": "morning"},
      {"character": "後", "word": "後ろ", "reading": "うしろ", "gloss": "behind", "example": "右をみてから、後ろをみます。", "exampleReading": "みぎをみてから、うしろをみます。", "translation": "I look right, then behind me.", "id": "kanjiakd", "meaning": "after", "on": "ゴ", "kun": "うしろ", "strokes": 9, "also": "午後", "alsoKana": "ごご", "alsoGloss": "afternoon"},
    ],
  },
  {
    id: "unit12", level: "N5", title: "Compass points",
    tip: "Draw the sunrise through the tree in 東. Cover the English labels on a compass and name each point.",
    cards: [
      {"character": "東", "word": "東", "reading": "ひがし", "gloss": "east", "example": "東から西へいきます。", "exampleReading": "ひがしからにしへいきます。", "translation": "We go from east to west.", "id": "kanjiala", "meaning": "east", "on": "トウ", "kun": "ひがし", "strokes": 8, "also": "東京", "alsoKana": "とうきょう", "alsoGloss": "Tokyo"},
      {"character": "西", "word": "西", "reading": "にし", "gloss": "west", "example": "東から西へいきます。", "exampleReading": "ひがしからにしへいきます。", "translation": "We go from east to west.", "id": "kanjialb", "meaning": "west", "on": "セイ", "kun": "にし", "strokes": 6, "also": "関西", "alsoKana": "かんさい", "alsoGloss": "Kansai"},
      {"character": "南", "word": "南", "reading": "みなみ", "gloss": "south", "example": "南はあたたかく、北はさむいです。", "exampleReading": "みなみはあたたかく、きたはさむいです。", "translation": "The south is warm and the north is cold.", "id": "kanjialc", "meaning": "south", "on": "ナン", "kun": "みなみ", "strokes": 9, "also": "南口", "alsoKana": "みなみぐち", "alsoGloss": "south exit"},
      {"character": "北", "word": "北", "reading": "きた", "gloss": "north", "example": "南はあたたかく、北はさむいです。", "exampleReading": "みなみはあたたかく、きたはさむいです。", "translation": "The south is warm and the north is cold.", "id": "kanjiald", "meaning": "north", "on": "ホク", "kun": "きた", "strokes": 5, "also": "北海道", "alsoKana": "ほっかいどう", "alsoGloss": "Hokkaido"},
    ],
  },
  {
    id: "unit13", level: "N5", title: "Clock time",
    tip: "半 adds half an hour. Listen for the change in 一分 いっぷん and 五分 ごふん.",
    cards: [
      {"character": "今", "word": "今", "reading": "いま", "gloss": "now", "example": "今、七時半です。", "exampleReading": "いま、しちじはんです。", "translation": "It is 7:30 now.", "id": "kanjiama", "meaning": "now", "on": "コン", "kun": "いま", "strokes": 4, "also": "今日", "alsoKana": "きょう", "alsoGloss": "today"},
      {"character": "時", "word": "時", "reading": "じ", "gloss": "hour", "example": "今、七時半です。", "exampleReading": "いま、しちじはんです。", "translation": "It is 7:30 now.", "id": "kanjiamb", "meaning": "time", "on": "ジ", "kun": "とき", "strokes": 10, "also": "時", "alsoKana": "とき", "alsoGloss": "time"},
      {"character": "分", "word": "分", "reading": "ふん", "gloss": "minute", "example": "あと五分です。", "exampleReading": "あとごふんです。", "translation": "Five minutes left.", "id": "kanjiamc", "meaning": "part / minute", "on": "フン", "kun": "わける", "strokes": 4, "also": "自分", "alsoKana": "じぶん", "alsoGloss": "oneself"},
      {"character": "半", "word": "半", "reading": "はん", "gloss": "half", "example": "今、七時半です。", "exampleReading": "いま、しちじはんです。", "translation": "It is 7:30 now.", "id": "kanjiamd", "meaning": "half", "on": "ハン", "kun": "なかば", "strokes": 5, "also": "半年", "alsoKana": "はんとし", "alsoGloss": "half a year"},
    ],
  },
  {
    id: "unit14", level: "N5", title: "A school day",
    tip: "A person 亻 leans against 木 to rest in 休. Change 午前 to 午後 ごご to move past noon.",
    cards: [
      {"character": "午", "word": "午前", "reading": "ごぜん", "gloss": "morning", "example": "午前は休みです。", "exampleReading": "ごぜんはやすみです。", "translation": "We have the morning off.", "id": "kanjiana", "meaning": "noon", "on": "ゴ", "kun": "", "strokes": 4, "also": "午後", "alsoKana": "ごご", "alsoGloss": "afternoon"},
      {"character": "休", "word": "休み", "reading": "やすみ", "gloss": "break", "example": "午前は休みです。", "exampleReading": "ごぜんはやすみです。", "translation": "We have the morning off.", "id": "kanjianb", "meaning": "rest", "on": "キュウ", "kun": "やすむ", "strokes": 6, "also": "休日", "alsoKana": "きゅうじつ", "alsoGloss": "day off"},
      {"character": "先", "word": "先生", "reading": "せんせい", "gloss": "teacher", "example": "先生は来年もここにいます。", "exampleReading": "せんせいはらいねんもここにいます。", "translation": "The teacher will be here next year too.", "id": "kanjianc", "meaning": "ahead", "on": "セン", "kun": "さき", "strokes": 6, "also": "先週", "alsoKana": "せんしゅう", "alsoGloss": "last week"},
      {"character": "年", "word": "来年", "reading": "らいねん", "gloss": "next year", "example": "先生は来年もここにいます。", "exampleReading": "せんせいはらいねんもここにいます。", "translation": "The teacher will be here next year too.", "id": "kanjiand", "meaning": "year", "on": "ネン", "kun": "とし", "strokes": 6, "also": "今年", "alsoKana": "ことし", "alsoGloss": "this year"},
    ],
  },
  {
    id: "unit15", level: "N5", title: "Weather report",
    tip: "Look for four drops under the top of 雨. Compare the shared 気 in the weather and a greeting.",
    cards: [
      {"character": "天", "word": "天気", "reading": "てんき", "gloss": "weather", "example": "いい天気ですね。", "exampleReading": "いいてんきですね。", "translation": "Lovely weather, isn't it?", "id": "kanjiaoa", "meaning": "sky / heaven", "on": "テン", "kun": "あめ", "strokes": 4, "also": "天国", "alsoKana": "てんごく", "alsoGloss": "heaven"},
      {"character": "気", "word": "元気", "reading": "げんき", "gloss": "well", "example": "雨のあと、空がきれいです。元気ですか。", "exampleReading": "あめのあと、そらがきれいです。げんきですか。", "translation": "The sky is beautiful after the rain. How are you?", "id": "kanjiaob", "meaning": "spirit", "on": "キ", "kun": "", "strokes": 6, "also": "天気", "alsoKana": "てんき", "alsoGloss": "weather"},
      {"character": "雨", "word": "雨", "reading": "あめ", "gloss": "rain", "example": "雨のあと、空がきれいです。元気ですか。", "exampleReading": "あめのあと、そらがきれいです。げんきですか。", "translation": "The sky is beautiful after the rain. How are you?", "id": "kanjiaoc", "meaning": "rain", "on": "ウ", "kun": "あめ", "strokes": 8, "also": "大雨", "alsoKana": "おおあめ", "alsoGloss": "heavy rain"},
      {"character": "空", "word": "空", "reading": "そら", "gloss": "sky", "example": "雨のあと、空がきれいです。元気ですか。", "exampleReading": "あめのあと、そらがきれいです。げんきですか。", "translation": "The sky is beautiful after the rain. How are you?", "id": "kanjiaod", "meaning": "sky / empty", "on": "クウ", "kun": "そら", "strokes": 8, "also": "空港", "alsoKana": "くうこう", "alsoGloss": "airport"},
    ],
  },
  {
    id: "unit16", level: "N5", title: "At the park",
    tip: "Stretch out your arms like 大. 高い describes height or price. A road or a wait can be 長い.",
    cards: [
      {"character": "大", "word": "大きい", "reading": "おおきい", "gloss": "big", "example": "大きいきと小さいきがあります。", "exampleReading": "おおきいきとちいさいきがあります。", "translation": "There is a big tree and a small tree.", "id": "kanjiapa", "meaning": "big", "on": "ダイ", "kun": "おおきい", "strokes": 3, "also": "大学", "alsoKana": "だいがく", "alsoGloss": "university"},
      {"character": "小", "word": "小さい", "reading": "ちいさい", "gloss": "small", "example": "大きいきと小さいきがあります。", "exampleReading": "おおきいきとちいさいきがあります。", "translation": "There is a big tree and a small tree.", "id": "kanjiapb", "meaning": "small", "on": "ショウ", "kun": "ちいさい", "strokes": 3, "also": "小学校", "alsoKana": "しょうがっこう", "alsoGloss": "primary school"},
      {"character": "高", "word": "高い", "reading": "たかい", "gloss": "tall or expensive", "example": "あの高いきのかげは長いです。", "exampleReading": "あのたかいきのかげはながいです。", "translation": "That tall tree has a long shadow.", "id": "kanjiapc", "meaning": "high", "on": "コウ", "kun": "たかい", "strokes": 10, "also": "高校", "alsoKana": "こうこう", "alsoGloss": "high school"},
      {"character": "長", "word": "長い", "reading": "ながい", "gloss": "long", "example": "あの高いきのかげは長いです。", "exampleReading": "あのたかいきのかげはながいです。", "translation": "That tall tree has a long shadow.", "id": "kanjiapd", "meaning": "long", "on": "チョウ", "kun": "ながい", "strokes": 8, "also": "社長", "alsoKana": "しゃちょう", "alsoGloss": "company president"},
    ],
  },
  {
    id: "unit17", level: "N5", title: "Friends",
    tip: "See a rice field 田 over strength 力 in 男. Read 男の子 おとこのこ as a whole word.",
    cards: [
      {"character": "男", "word": "男", "reading": "おとこ", "gloss": "man", "example": "男のこと女のこがいます。", "exampleReading": "おとこのことおんなのこがいます。", "translation": "There is a boy and a girl.", "id": "kanjiaqa", "meaning": "man", "on": "ダン", "kun": "おとこ", "strokes": 7, "also": "男性", "alsoKana": "だんせい", "alsoGloss": "man"},
      {"character": "女", "word": "女", "reading": "おんな", "gloss": "woman", "example": "男のこと女のこがいます。", "exampleReading": "おとこのことおんなのこがいます。", "translation": "There is a boy and a girl.", "id": "kanjiaqb", "meaning": "woman", "on": "ジョ", "kun": "おんな", "strokes": 3, "also": "女性", "alsoKana": "じょせい", "alsoGloss": "woman"},
      {"character": "友", "word": "友だち", "reading": "ともだち", "gloss": "friend", "example": "友だちの名前はゆきです。", "exampleReading": "ともだちのなまえはゆきです。", "translation": "My friend's name is Yuki.", "id": "kanjiaqc", "meaning": "friend", "on": "ユウ", "kun": "とも", "strokes": 4, "also": "友人", "alsoKana": "ゆうじん", "alsoGloss": "friend"},
      {"character": "名", "word": "名前", "reading": "なまえ", "gloss": "name", "example": "友だちの名前はゆきです。", "exampleReading": "ともだちのなまえはゆきです。", "translation": "My friend's name is Yuki.", "id": "kanjiaqd", "meaning": "name", "on": "メイ", "kun": "な", "strokes": 6, "also": "有名", "alsoKana": "ゆうめい", "alsoGloss": "famous"},
    ],
  },
  {
    id: "unit18", level: "N5", title: "Languages",
    tip: "Find 言 on the left of both language words. Picture an ear 耳 at the gate 門 in 聞.",
    cards: [
      {"character": "国", "word": "国", "reading": "くに", "gloss": "country", "example": "国では日本語を話します。", "exampleReading": "くにではにほんごをはなします。", "translation": "I speak Japanese in my home country.", "id": "kanjiara", "meaning": "country", "on": "コク", "kun": "くに", "strokes": 8, "also": "外国人", "alsoKana": "がいこくじん", "alsoGloss": "foreigner"},
      {"character": "語", "word": "日本語", "reading": "にほんご", "gloss": "Japanese language", "example": "国では日本語を話します。", "exampleReading": "くにではにほんごをはなします。", "translation": "I speak Japanese in my home country.", "id": "kanjiarb", "meaning": "language", "on": "ゴ", "kun": "かたる", "strokes": 14, "also": "語る", "alsoKana": "かたる", "alsoGloss": "to recount"},
      {"character": "話", "word": "話します", "reading": "はなします", "gloss": "speak", "example": "国では日本語を話します。", "exampleReading": "くにではにほんごをはなします。", "translation": "I speak Japanese in my home country.", "id": "kanjiarc", "meaning": "speak", "on": "ワ", "kun": "はなす", "strokes": 13, "also": "電話", "alsoKana": "でんわ", "alsoGloss": "telephone"},
      {"character": "聞", "word": "聞きます", "reading": "ききます", "gloss": "listen or ask", "example": "ラジオを聞きます。", "exampleReading": "ラジオをききます。", "translation": "I listen to the radio.", "id": "kanjiard", "meaning": "hear", "on": "ブン", "kun": "きく", "strokes": 14, "also": "新聞", "alsoKana": "しんぶん", "alsoGloss": "newspaper"},
    ],
  },
  {
    id: "unit19", level: "N5", title: "Reading and writing",
    tip: "Keep the kana after 読 and 書 attached. They change in 読んだ and 書いた while the kanji stays.",
    cards: [
      {"character": "読", "word": "読みます", "reading": "よみます", "gloss": "read", "example": "学生は字を読みます。", "exampleReading": "がくせいはじをよみます。", "translation": "Students read characters.", "id": "kanjiasa", "meaning": "read", "on": "ドク", "kun": "よむ", "strokes": 14, "also": "読書", "alsoKana": "どくしょ", "alsoGloss": "reading books"},
      {"character": "書", "word": "書きます", "reading": "かきます", "gloss": "write", "example": "ノートにこたえを書きます。", "exampleReading": "ノートにこたえをかきます。", "translation": "I write the answer in a notebook.", "id": "kanjiasb", "meaning": "write", "on": "ショ", "kun": "かく", "strokes": 10, "also": "図書館", "alsoKana": "としょかん", "alsoGloss": "library"},
      {"character": "字", "word": "字", "reading": "じ", "gloss": "written character", "example": "学生は字を読みます。", "exampleReading": "がくせいはじをよみます。", "translation": "Students read characters.", "id": "kanjiasc", "meaning": "character", "on": "ジ", "kun": "あざ", "strokes": 6, "also": "漢字", "alsoKana": "かんじ", "alsoGloss": "Chinese character"},
      {"character": "生", "word": "学生", "reading": "がくせい", "gloss": "student", "example": "学生は字を読みます。", "exampleReading": "がくせいはじをよみます。", "translation": "Students read characters.", "id": "kanjiasd", "meaning": "life / birth", "on": "セイ", "kun": "うまれる", "strokes": 5, "also": "生まれる", "alsoKana": "うまれる", "alsoGloss": "to be born"},
    ],
  },
  {
    id: "unit20", level: "N5", title: "Commuting",
    tip: "Notice that 車 alone is くるま and becomes しゃ in 電車. Trace 入 from the narrow top.",
    cards: [
      {"character": "車", "word": "車", "reading": "くるま", "gloss": "car", "example": "車でえきにいきます。", "exampleReading": "くるまでえきにいきます。", "translation": "I go to the station by car.", "id": "kanjiata", "meaning": "vehicle", "on": "シャ", "kun": "くるま", "strokes": 7, "also": "電車", "alsoKana": "でんしゃ", "alsoGloss": "train"},
      {"character": "電", "word": "電車", "reading": "でんしゃ", "gloss": "train", "example": "電車がえきに入ります。すぐ出ます。", "exampleReading": "でんしゃがえきにはいります。すぐでます。", "translation": "A train enters the station and leaves right away.", "id": "kanjiatb", "meaning": "electricity", "on": "デン", "kun": "", "strokes": 13, "also": "電気", "alsoKana": "でんき", "alsoGloss": "electricity"},
      {"character": "入", "word": "入ります", "reading": "はいります", "gloss": "enter", "example": "電車がえきに入ります。すぐ出ます。", "exampleReading": "でんしゃがえきにはいります。すぐでます。", "translation": "A train enters the station and leaves right away.", "id": "kanjiatc", "meaning": "enter", "on": "ニュウ", "kun": "はいる", "strokes": 2, "also": "入口", "alsoKana": "いりぐち", "alsoGloss": "entrance"},
      {"character": "出", "word": "出ます", "reading": "でます", "gloss": "leave", "example": "電車がえきに入ります。すぐ出ます。", "exampleReading": "でんしゃがえきにはいります。すぐでます。", "translation": "A train enters the station and leaves right away.", "id": "kanjiatd", "meaning": "exit", "on": "シュツ", "kun": "でる", "strokes": 5, "also": "出口", "alsoKana": "でぐち", "alsoGloss": "exit"},
    ],
  },
  {
    id: "unit21", level: "N5", title: "Weekly routines",
    tip: "Use the same ending in 今週, 来週 らいしゅう and 毎週 まいしゅう. Listen to the doubled consonant in 先週 せんしゅう.",
    cards: [
      {"character": "毎", "word": "毎日", "reading": "まいにち", "gloss": "every day", "example": "毎日ここに来ます。", "exampleReading": "まいにちここにきます。", "translation": "I come here every day.", "id": "kanjiaua", "meaning": "every", "on": "マイ", "kun": "", "strokes": 6, "also": "毎朝", "alsoKana": "まいあさ", "alsoGloss": "every morning"},
      {"character": "来", "word": "来ます", "reading": "きます", "gloss": "come", "example": "毎日ここに来ます。", "exampleReading": "まいにちここにきます。", "translation": "I come here every day.", "id": "kanjiaub", "meaning": "come", "on": "ライ", "kun": "くる", "strokes": 7, "also": "来月", "alsoKana": "らいげつ", "alsoGloss": "next month"},
      {"character": "週", "word": "今週", "reading": "こんしゅう", "gloss": "this week", "example": "今週の土曜日もです。", "exampleReading": "こんしゅうのどようびもです。", "translation": "This Saturday too.", "id": "kanjiauc", "meaning": "week", "on": "シュウ", "kun": "", "strokes": 11, "also": "来週", "alsoKana": "らいしゅう", "alsoGloss": "next week"},
      {"character": "土", "word": "土曜日", "reading": "どようび", "gloss": "Saturday", "example": "今週の土曜日もです。", "exampleReading": "こんしゅうのどようびもです。", "translation": "This Saturday too.", "id": "kanjiaud", "meaning": "earth", "on": "ド", "kun": "つち", "strokes": 3, "also": "土", "alsoKana": "つち", "alsoGloss": "soil"},
    ],
  },
  {
    id: "unit22", level: "N5", title: "Time and colour",
    tip: "Spot the sun 日 between the doors in 間. Think of the space or time between two things.",
    cards: [
      {"character": "間", "word": "時間", "reading": "じかん", "gloss": "time", "example": "時間がありますか。", "exampleReading": "じかんがありますか。", "translation": "Do you have time?", "id": "kanjiava", "meaning": "interval", "on": "カン", "kun": "あいだ", "strokes": 12, "also": "間", "alsoKana": "あいだ", "alsoGloss": "between"},
      {"character": "白", "word": "白い", "reading": "しろい", "gloss": "white", "example": "白いかみ、黒いペン、赤いペンがいります。", "exampleReading": "しろいかみ、くろいペン、あかいペンがいります。", "translation": "I need white paper, a black pen and a red pen.", "id": "kanjiavb", "meaning": "white", "on": "ハク", "kun": "しろ", "strokes": 5, "also": "白紙", "alsoKana": "はくし", "alsoGloss": "blank paper"},
      {"character": "黒", "word": "黒い", "reading": "くろい", "gloss": "black", "example": "白いかみ、黒いペン、赤いペンがいります。", "exampleReading": "しろいかみ、くろいペン、あかいペンがいります。", "translation": "I need white paper, a black pen and a red pen.", "id": "kanjiavc", "meaning": "black", "on": "コク", "kun": "くろ", "strokes": 11, "also": "黒板", "alsoKana": "こくばん", "alsoGloss": "blackboard"},
      {"character": "赤", "word": "赤い", "reading": "あかい", "gloss": "red", "example": "白いかみ、黒いペン、赤いペンがいります。", "exampleReading": "しろいかみ、くろいペン、あかいペンがいります。", "translation": "I need white paper, a black pen and a red pen.", "id": "kanjiavd", "meaning": "red", "on": "セキ", "kun": "あか", "strokes": 7, "also": "赤ちゃん", "alsoKana": "あかちゃん", "alsoGloss": "baby"},
    ],
  },
  {
    id: "unit23", level: "N5", title: "Everyday purchases",
    tip: "Double 夕 in 多 suggests more. The slant under 小 in 少 takes a little away.",
    cards: [
      {"character": "買", "word": "買います", "reading": "かいます", "gloss": "buy", "example": "安いパンを買います。", "exampleReading": "やすいパンをかいます。", "translation": "I buy inexpensive bread.", "id": "kanjiawa", "meaning": "buy", "on": "バイ", "kun": "かう", "strokes": 12, "also": "買い物", "alsoKana": "かいもの", "alsoGloss": "shopping"},
      {"character": "安", "word": "安い", "reading": "やすい", "gloss": "inexpensive", "example": "安いパンを買います。", "exampleReading": "やすいパンをかいます。", "translation": "I buy inexpensive bread.", "id": "kanjiawb", "meaning": "cheap / safe", "on": "アン", "kun": "やすい", "strokes": 6, "also": "安心", "alsoKana": "あんしん", "alsoGloss": "relief"},
      {"character": "多", "word": "多い", "reading": "おおい", "gloss": "many", "example": "ひとが多いので、少しまちます。", "exampleReading": "ひとがおおいので、すこしまちます。", "translation": "There are many people, so I wait a little.", "id": "kanjiawc", "meaning": "many", "on": "タ", "kun": "おおい", "strokes": 6, "also": "多分", "alsoKana": "たぶん", "alsoGloss": "probably"},
      {"character": "少", "word": "少し", "reading": "すこし", "gloss": "a little", "example": "ひとが多いので、少しまちます。", "exampleReading": "ひとがおおいので、すこしまちます。", "translation": "There are many people, so I wait a little.", "id": "kanjiawd", "meaning": "few", "on": "ショウ", "kun": "すくない", "strokes": 4, "also": "少ない", "alsoKana": "すくない", "alsoGloss": "few"},
    ],
  },
  {
    id: "unit24", level: "N5", title: "At the table",
    tip: "Start with the mouth 口. Add two horizontal lines inside a taller box for the eye 目.",
    cards: [
      {"character": "口", "word": "口", "reading": "くち", "gloss": "mouth", "example": "手で口をかくします。", "exampleReading": "てでくちをかくします。", "translation": "I cover my mouth with my hand.", "id": "kanjiaxa", "meaning": "mouth", "on": "コウ", "kun": "くち", "strokes": 3, "also": "人口", "alsoKana": "じんこう", "alsoGloss": "population"},
      {"character": "手", "word": "手", "reading": "て", "gloss": "hand", "example": "手で口をかくします。", "exampleReading": "てでくちをかくします。", "translation": "I cover my mouth with my hand.", "id": "kanjiaxb", "meaning": "hand", "on": "シュ", "kun": "て", "strokes": 4, "also": "選手", "alsoKana": "せんしゅ", "alsoGloss": "athlete"},
      {"character": "目", "word": "目", "reading": "め", "gloss": "eye", "example": "目をとじて、耳をすませます。", "exampleReading": "めをとじて、みみをすませます。", "translation": "I close my eyes and listen carefully.", "id": "kanjiaxc", "meaning": "eye", "on": "モク", "kun": "め", "strokes": 5, "also": "目的", "alsoKana": "もくてき", "alsoGloss": "purpose"},
      {"character": "耳", "word": "耳", "reading": "みみ", "gloss": "ear", "example": "目をとじて、耳をすませます。", "exampleReading": "めをとじて、みみをすませます。", "translation": "I close my eyes and listen carefully.", "id": "kanjiaxd", "meaning": "ear", "on": "ジ", "kun": "みみ", "strokes": 6, "also": "耳鼻科", "alsoKana": "じびか", "alsoGloss": "ENT clinic"},
    ],
  },
  {
    id: "unit25", level: "N5", title: "Home life",
    tip: "Imagine a roof over the family in 家. Compare いえ for a house with うち for home.",
    cards: [
      {"character": "私", "word": "私", "reading": "わたし", "gloss": "I", "example": "朝、私は家をでます。", "exampleReading": "あさ、わたしはいえをでます。", "translation": "I leave home in the morning.", "id": "kanjiaya", "meaning": "I / private", "on": "シ", "kun": "わたし", "strokes": 7, "also": "私立", "alsoKana": "しりつ", "alsoGloss": "private (school)"},
      {"character": "家", "word": "家", "reading": "いえ", "gloss": "house", "example": "朝、私は家をでます。", "exampleReading": "あさ、わたしはいえをでます。", "translation": "I leave home in the morning.", "id": "kanjiayb", "meaning": "house", "on": "カ", "kun": "いえ", "strokes": 10, "also": "家族", "alsoKana": "かぞく", "alsoGloss": "family"},
      {"character": "朝", "word": "朝", "reading": "あさ", "gloss": "morning", "example": "朝、私は家をでます。", "exampleReading": "あさ、わたしはいえをでます。", "translation": "I leave home in the morning.", "id": "kanjiayc", "meaning": "morning", "on": "チョウ", "kun": "あさ", "strokes": 12, "also": "今朝", "alsoKana": "けさ", "alsoGloss": "this morning"},
      {"character": "夜", "word": "夜", "reading": "よる", "gloss": "night", "example": "夜、おそくかえります。", "exampleReading": "よる、おそくかえります。", "translation": "I return late at night.", "id": "kanjiayd", "meaning": "night", "on": "ヤ", "kun": "よる", "strokes": 8, "also": "今夜", "alsoKana": "こんや", "alsoGloss": "tonight"},
    ],
  },
  {
    id: "unit26", level: "N4", title: "Four seasons",
    tip: "Find 日 under the spring shoots in 春 and 火 next to the grain in 秋. Recall one activity per season.",
    cards: [
      {"character": "春", "word": "春", "reading": "はる", "gloss": "spring", "example": "春ははながさき、夏はあついです。", "exampleReading": "はるははながさき、なつはあついです。", "translation": "Flowers bloom in spring and summer is hot.", "id": "kanjiaza", "meaning": "spring", "on": "シュン", "kun": "はる", "strokes": 9, "also": "春休み", "alsoKana": "はるやすみ", "alsoGloss": "spring break"},
      {"character": "夏", "word": "夏", "reading": "なつ", "gloss": "summer", "example": "春ははながさき、夏はあついです。", "exampleReading": "はるははながさき、なつはあついです。", "translation": "Flowers bloom in spring and summer is hot.", "id": "kanjiazb", "meaning": "summer", "on": "カ", "kun": "なつ", "strokes": 10, "also": "夏休み", "alsoKana": "なつやすみ", "alsoGloss": "summer break"},
      {"character": "秋", "word": "秋", "reading": "あき", "gloss": "autumn", "example": "秋はすずしく、冬はさむいです。", "exampleReading": "あきはすずしく、ふゆはさむいです。", "translation": "Autumn is cool and winter is cold.", "id": "kanjiazc", "meaning": "autumn", "on": "シュウ", "kun": "あき", "strokes": 9, "also": "秋分", "alsoKana": "しゅうぶん", "alsoGloss": "autumn equinox"},
      {"character": "冬", "word": "冬", "reading": "ふゆ", "gloss": "winter", "example": "秋はすずしく、冬はさむいです。", "exampleReading": "あきはすずしく、ふゆはさむいです。", "translation": "Autumn is cool and winter is cold.", "id": "kanjiazd", "meaning": "winter", "on": "トウ", "kun": "ふゆ", "strokes": 5, "also": "冬休み", "alsoKana": "ふゆやすみ", "alsoGloss": "winter break"},
    ],
  },
  {
    id: "unit27", level: "N4", title: "Siblings",
    tip: "Both sisters share 女. The right side of 姉 resembles 市 and the right side of 妹 is 未. Use お姉さん for someone else's older sister.",
    cards: [
      {"character": "兄", "word": "兄", "reading": "あに", "gloss": "my older brother", "example": "兄と弟はサッカーがすきです。", "exampleReading": "あにとおとうとはサッカーがすきです。", "translation": "My brothers like football.", "id": "kanjibaa", "meaning": "older brother", "on": "ケイ", "kun": "あに", "strokes": 5, "also": "兄弟", "alsoKana": "きょうだい", "alsoGloss": "siblings"},
      {"character": "弟", "word": "弟", "reading": "おとうと", "gloss": "my younger brother", "example": "兄と弟はサッカーがすきです。", "exampleReading": "あにとおとうとはサッカーがすきです。", "translation": "My brothers like football.", "id": "kanjibab", "meaning": "younger brother", "on": "テイ", "kun": "おとうと", "strokes": 7, "also": "弟さん", "alsoKana": "おとうとさん", "alsoGloss": "younger brother"},
      {"character": "姉", "word": "姉", "reading": "あね", "gloss": "my older sister", "example": "姉と妹はテニスがすきです。", "exampleReading": "あねといもうとはテニスがすきです。", "translation": "My sisters like tennis.", "id": "kanjibac", "meaning": "older sister", "on": "シ", "kun": "あね", "strokes": 8, "also": "姉妹", "alsoKana": "しまい", "alsoGloss": "sisters"},
      {"character": "妹", "word": "妹", "reading": "いもうと", "gloss": "my younger sister", "example": "姉と妹はテニスがすきです。", "exampleReading": "あねといもうとはテニスがすきです。", "translation": "My sisters like tennis.", "id": "kanjibad", "meaning": "younger sister", "on": "マイ", "kun": "いもうと", "strokes": 8, "also": "妹さん", "alsoKana": "いもうとさん", "alsoGloss": "younger sister"},
    ],
  },
  {
    id: "unit28", level: "N4", title: "Family visit",
    tip: "Imagine a parent watching 見 from beside a tree. Say the whole phrase 町に住んでいます with に.",
    cards: [
      {"character": "親", "word": "両親", "reading": "りょうしん", "gloss": "parents", "example": "両親はこの町に住んでいます。", "exampleReading": "りょうしんはこのまちにすんでいます。", "translation": "My parents live in this town.", "id": "kanjibba", "meaning": "parent", "on": "シン", "kun": "おや", "strokes": 16, "also": "親", "alsoKana": "おや", "alsoGloss": "parent"},
      {"character": "族", "word": "家族", "reading": "かぞく", "gloss": "family", "example": "家族にあいにいきます。", "exampleReading": "かぞくにあいにいきます。", "translation": "I am going to see my family.", "id": "kanjibbb", "meaning": "clan", "on": "ゾク", "kun": "", "strokes": 11, "also": "水族館", "alsoKana": "すいぞくかん", "alsoGloss": "aquarium"},
      {"character": "住", "word": "住んで", "reading": "すんで", "gloss": "live", "example": "両親はこの町に住んでいます。", "exampleReading": "りょうしんはこのまちにすんでいます。", "translation": "My parents live in this town.", "id": "kanjibbc", "meaning": "reside", "on": "ジュウ", "kun": "すむ", "strokes": 7, "also": "住所", "alsoKana": "じゅうしょ", "alsoGloss": "address"},
      {"character": "町", "word": "町", "reading": "まち", "gloss": "town", "example": "両親はこの町に住んでいます。", "exampleReading": "りょうしんはこのまちにすんでいます。", "translation": "My parents live in this town.", "id": "kanjibbd", "meaning": "town", "on": "チョウ", "kun": "まち", "strokes": 7, "also": "町長", "alsoKana": "ちょうちょう", "alsoGloss": "town mayor"},
    ],
  },
  {
    id: "unit29", level: "N4", title: "Changing towns",
    tip: "A ten 十 above a mouth 口 can remind you of an old story. Use 古い for objects, not a person's age.",
    cards: [
      {"character": "古", "word": "古い", "reading": "ふるい", "gloss": "old", "example": "古いへやはえきに近いです。", "exampleReading": "ふるいへやはえきにちかいです。", "translation": "The old room is near the station.", "id": "kanjibca", "meaning": "old", "on": "コ", "kun": "ふるい", "strokes": 5, "also": "中古", "alsoKana": "ちゅうこ", "alsoGloss": "used goods"},
      {"character": "新", "word": "新しい", "reading": "あたらしい", "gloss": "new", "example": "新しいへやは広いです。", "exampleReading": "あたらしいへやはひろいです。", "translation": "The new room is spacious.", "id": "kanjibcb", "meaning": "new", "on": "シン", "kun": "あたらしい", "strokes": 13, "also": "新聞", "alsoKana": "しんぶん", "alsoGloss": "newspaper"},
      {"character": "広", "word": "広い", "reading": "ひろい", "gloss": "spacious", "example": "新しいへやは広いです。", "exampleReading": "あたらしいへやはひろいです。", "translation": "The new room is spacious.", "id": "kanjibcc", "meaning": "wide", "on": "コウ", "kun": "ひろい", "strokes": 5, "also": "広場", "alsoKana": "ひろば", "alsoGloss": "plaza"},
      {"character": "近", "word": "近い", "reading": "ちかい", "gloss": "near", "example": "古いへやはえきに近いです。", "exampleReading": "ふるいへやはえきにちかいです。", "translation": "The old room is near the station.", "id": "kanjibcd", "meaning": "near", "on": "キン", "kun": "ちかい", "strokes": 7, "also": "近所", "alsoKana": "きんじょ", "alsoGloss": "neighbourhood"},
    ],
  },
  {
    id: "unit30", level: "N4", title: "At the crossing",
    tip: "Find 止 at the top of 歩. Imagine a foot pausing before another step. Compare 止めます, to stop something.",
    cards: [
      {"character": "道", "word": "道", "reading": "みち", "gloss": "road", "example": "この道を歩きます。", "exampleReading": "このみちをあるきます。", "translation": "I walk along this road.", "id": "kanjibda", "meaning": "road", "on": "ドウ", "kun": "みち", "strokes": 12, "also": "北海道", "alsoKana": "ほっかいどう", "alsoGloss": "Hokkaido"},
      {"character": "歩", "word": "歩きます", "reading": "あるきます", "gloss": "walk", "example": "この道を歩きます。", "exampleReading": "このみちをあるきます。", "translation": "I walk along this road.", "id": "kanjibdb", "meaning": "walk", "on": "ホ", "kun": "あるく", "strokes": 8, "also": "散歩", "alsoKana": "さんぽ", "alsoGloss": "stroll"},
      {"character": "走", "word": "走ります", "reading": "はしります", "gloss": "run", "example": "こうえんまで走ります。ここで止まります。", "exampleReading": "こうえんまではしります。ここでとまります。", "translation": "I run to the park. I stop here.", "id": "kanjibdc", "meaning": "run", "on": "ソウ", "kun": "はしる", "strokes": 7, "also": "走る", "alsoKana": "はしる", "alsoGloss": "to run"},
      {"character": "止", "word": "止まります", "reading": "とまります", "gloss": "stop", "example": "こうえんまで走ります。ここで止まります。", "exampleReading": "こうえんまではしります。ここでとまります。", "translation": "I run to the park. I stop here.", "id": "kanjibdd", "meaning": "stop", "on": "シ", "kun": "とまる", "strokes": 4, "also": "中止", "alsoKana": "ちゅうし", "alsoGloss": "cancellation"},
    ],
  },
  {
    id: "unit31", level: "N4", title: "On your feet",
    tip: "A person 亻 beside 本 suggests the body. Use 体力 たいりょく for physical stamina.",
    cards: [
      {"character": "立", "word": "立ちます", "reading": "たちます", "gloss": "stand", "example": "かた足で立ちます。", "exampleReading": "かたあしでたちます。", "translation": "I stand on one leg.", "id": "kanjibea", "meaning": "stand", "on": "リツ", "kun": "たつ", "strokes": 5, "also": "国立", "alsoKana": "こくりつ", "alsoGloss": "national"},
      {"character": "足", "word": "足", "reading": "あし", "gloss": "foot or leg", "example": "かた足で立ちます。", "exampleReading": "かたあしでたちます。", "translation": "I stand on one leg.", "id": "kanjibeb", "meaning": "foot", "on": "ソク", "kun": "あし", "strokes": 7, "also": "足りる", "alsoKana": "たりる", "alsoGloss": "to be enough"},
      {"character": "体", "word": "体", "reading": "からだ", "gloss": "body", "example": "体の力をぬいてください。", "exampleReading": "からだのちからをぬいてください。", "translation": "Please relax your body.", "id": "kanjibec", "meaning": "body", "on": "タイ", "kun": "からだ", "strokes": 7, "also": "体育", "alsoKana": "たいいく", "alsoGloss": "PE"},
      {"character": "力", "word": "力", "reading": "ちから", "gloss": "strength", "example": "体の力をぬいてください。", "exampleReading": "からだのちからをぬいてください。", "translation": "Please relax your body.", "id": "kanjibed", "meaning": "power", "on": "リョク", "kun": "ちから", "strokes": 2, "also": "電力", "alsoKana": "でんりょく", "alsoGloss": "electric power"},
    ],
  },
  {
    id: "unit32", level: "N4", title: "Getting around",
    tip: "Spot 車 in 転 and in the middle of 運. Switch between 自転車 and 運転 to hear てん twice.",
    cards: [
      {"character": "自", "word": "自分", "reading": "じぶん", "gloss": "oneself", "example": "自分で運転します。", "exampleReading": "じぶんでうんてんします。", "translation": "I drive myself.", "id": "kanjibfa", "meaning": "self", "on": "ジ", "kun": "みずから", "strokes": 6, "also": "自由", "alsoKana": "じゆう", "alsoGloss": "freedom"},
      {"character": "転", "word": "自転車", "reading": "じてんしゃ", "gloss": "bicycle", "example": "自転車はいい運動です。", "exampleReading": "じてんしゃはいいうんどうです。", "translation": "Cycling is good exercise.", "id": "kanjibfb", "meaning": "turn", "on": "テン", "kun": "ころぶ", "strokes": 11, "also": "運転", "alsoKana": "うんてん", "alsoGloss": "driving"},
      {"character": "運", "word": "運転", "reading": "うんてん", "gloss": "driving", "example": "自分で運転します。", "exampleReading": "じぶんでうんてんします。", "translation": "I drive myself.", "id": "kanjibfc", "meaning": "carry / luck", "on": "ウン", "kun": "はこぶ", "strokes": 12, "also": "運ぶ", "alsoKana": "はこぶ", "alsoGloss": "to carry"},
      {"character": "動", "word": "運動", "reading": "うんどう", "gloss": "exercise", "example": "自転車はいい運動です。", "exampleReading": "じてんしゃはいいうんどうです。", "translation": "Cycling is good exercise.", "id": "kanjibfd", "meaning": "move", "on": "ドウ", "kun": "うごく", "strokes": 11, "also": "動物", "alsoKana": "どうぶつ", "alsoGloss": "animal"},
    ],
  },
  {
    id: "unit33", level: "N4", title: "Rail travel",
    tip: "The road shape 辶 appears in 通. Distinguish 着きます, arrive, from 着ます きます, wear.",
    cards: [
      {"character": "発", "word": "出発", "reading": "しゅっぱつ", "gloss": "departure", "example": "急行が出発します。", "exampleReading": "きゅうこうがしゅっぱつします。", "translation": "The express train departs.", "id": "kanjibga", "meaning": "depart", "on": "ハツ", "kun": "", "strokes": 9, "also": "発音", "alsoKana": "はつおん", "alsoGloss": "pronunciation"},
      {"character": "着", "word": "着きます", "reading": "つきます", "gloss": "arrive", "example": "トンネルを通ります。すぐ着きます。", "exampleReading": "トンネルをとおります。すぐつきます。", "translation": "We pass through a tunnel and arrive shortly.", "id": "kanjibgb", "meaning": "arrive / wear", "on": "チャク", "kun": "つく", "strokes": 12, "also": "着物", "alsoKana": "きもの", "alsoGloss": "kimono"},
      {"character": "急", "word": "急行", "reading": "きゅうこう", "gloss": "express train", "example": "急行が出発します。", "exampleReading": "きゅうこうがしゅっぱつします。", "translation": "The express train departs.", "id": "kanjibgc", "meaning": "urgent", "on": "キュウ", "kun": "いそぐ", "strokes": 9, "also": "急ぐ", "alsoKana": "いそぐ", "alsoGloss": "to hurry"},
      {"character": "通", "word": "通ります", "reading": "とおります", "gloss": "pass through", "example": "トンネルを通ります。すぐ着きます。", "exampleReading": "トンネルをとおります。すぐつきます。", "translation": "We pass through a tunnel and arrive shortly.", "id": "kanjibgd", "meaning": "pass through", "on": "ツウ", "kun": "とおる", "strokes": 10, "also": "交通", "alsoKana": "こうつう", "alsoGloss": "transport"},
    ],
  },
  {
    id: "unit34", level: "N4", title: "Making plans",
    tip: "Picture birds gathering on the tree in 集. A person is marked with に in 友だちに会います.",
    cards: [
      {"character": "会", "word": "会います", "reading": "あいます", "gloss": "meet", "example": "ともだちに会います。ここで待ちます。", "exampleReading": "ともだちにあいます。ここでまちます。", "translation": "I will meet a friend. I will wait here.", "id": "kanjibha", "meaning": "meet", "on": "カイ", "kun": "あう", "strokes": 6, "also": "会社", "alsoKana": "かいしゃ", "alsoGloss": "company"},
      {"character": "場", "word": "場所", "reading": "ばしょ", "gloss": "place", "example": "いつもの場所に集まります。", "exampleReading": "いつものばしょにあつまります。", "translation": "We gather at the usual place.", "id": "kanjibhb", "meaning": "place", "on": "ジョウ", "kun": "ば", "strokes": 12, "also": "工場", "alsoKana": "こうじょう", "alsoGloss": "factory"},
      {"character": "待", "word": "待ちます", "reading": "まちます", "gloss": "wait", "example": "ともだちに会います。ここで待ちます。", "exampleReading": "ともだちにあいます。ここでまちます。", "translation": "I will meet a friend. I will wait here.", "id": "kanjibhc", "meaning": "wait", "on": "タイ", "kun": "まつ", "strokes": 9, "also": "待合室", "alsoKana": "まちあいしつ", "alsoGloss": "waiting room"},
      {"character": "集", "word": "集まります", "reading": "あつまります", "gloss": "gather", "example": "いつもの場所に集まります。", "exampleReading": "いつものばしょにあつまります。", "translation": "We gather at the usual place.", "id": "kanjibhd", "meaning": "gather", "on": "シュウ", "kun": "あつまる", "strokes": 12, "also": "集める", "alsoKana": "あつめる", "alsoGloss": "to collect"},
    ],
  },
  {
    id: "unit35", level: "N4", title: "Working life",
    tip: "Read 仕事 and 用事 together. The same 事 sounds like ごと in one and じ in the other.",
    cards: [
      {"character": "仕", "word": "仕事", "reading": "しごと", "gloss": "work", "example": "公園で社長と仕事をします。", "exampleReading": "こうえんでしゃちょうとしごとをします。", "translation": "I work with the president in the park.", "id": "kanjibia", "meaning": "serve", "on": "シ", "kun": "つかえる", "strokes": 5, "also": "仕方", "alsoKana": "しかた", "alsoGloss": "way of doing"},
      {"character": "事", "word": "用事", "reading": "ようじ", "gloss": "errand", "example": "きょうは用事があります。", "exampleReading": "きょうはようじがあります。", "translation": "I have an errand today.", "id": "kanjibib", "meaning": "matter", "on": "ジ", "kun": "こと", "strokes": 8, "also": "食事", "alsoKana": "しょくじ", "alsoGloss": "meal"},
      {"character": "公", "word": "公園", "reading": "こうえん", "gloss": "park", "example": "公園で社長と仕事をします。", "exampleReading": "こうえんでしゃちょうとしごとをします。", "translation": "I work with the president in the park.", "id": "kanjibic", "meaning": "public", "on": "コウ", "kun": "おおやけ", "strokes": 4, "also": "公立", "alsoKana": "こうりつ", "alsoGloss": "public"},
      {"character": "社", "word": "社長", "reading": "しゃちょう", "gloss": "company president", "example": "公園で社長と仕事をします。", "exampleReading": "こうえんでしゃちょうとしごとをします。", "translation": "I work with the president in the park.", "id": "kanjibid", "meaning": "company", "on": "シャ", "kun": "やしろ", "strokes": 7, "also": "神社", "alsoKana": "じんじゃ", "alsoGloss": "shrine"},
    ],
  },
  {
    id: "unit36", level: "N4", title: "In the office",
    tip: "Find 工 like a steel beam in 工場. In 社員 and 店員 てんいん the final 員 identifies a member of staff.",
    cards: [
      {"character": "員", "word": "社員", "reading": "しゃいん", "gloss": "employee", "example": "社員は工場で作業をします。", "exampleReading": "しゃいんはこうじょうでさぎょうをします。", "translation": "Employees work at the factory.", "id": "kanjibja", "meaning": "member", "on": "イン", "kun": "", "strokes": 10, "also": "店員", "alsoKana": "てんいん", "alsoGloss": "shop assistant"},
      {"character": "工", "word": "工場", "reading": "こうじょう", "gloss": "factory", "example": "社員は工場で作業をします。", "exampleReading": "しゃいんはこうじょうでさぎょうをします。", "translation": "Employees work at the factory.", "id": "kanjibjb", "meaning": "craft", "on": "コウ", "kun": "", "strokes": 3, "also": "工事", "alsoKana": "こうじ", "alsoGloss": "construction"},
      {"character": "業", "word": "作業", "reading": "さぎょう", "gloss": "task", "example": "社員は工場で作業をします。", "exampleReading": "しゃいんはこうじょうでさぎょうをします。", "translation": "Employees work at the factory.", "id": "kanjibjc", "meaning": "industry", "on": "ギョウ", "kun": "わざ", "strokes": 13, "also": "授業", "alsoKana": "じゅぎょう", "alsoGloss": "class"},
      {"character": "用", "word": "用紙", "reading": "ようし", "gloss": "form", "example": "この用紙にかいてください。", "exampleReading": "このようしにかいてください。", "translation": "Please write on this form.", "id": "kanjibjd", "meaning": "use", "on": "ヨウ", "kun": "もちいる", "strokes": 5, "also": "用事", "alsoKana": "ようじ", "alsoGloss": "errand"},
    ],
  },
  {
    id: "unit37", level: "N4", title: "Class begins",
    tip: "The sun 日 over 十 in 早 can look like sunrise over a signpost. Add 日 before 曜日 for Sunday.",
    cards: [
      {"character": "始", "word": "始まります", "reading": "はじまります", "gloss": "start", "example": "なん曜日に始まりますか。", "exampleReading": "なんようびにはじまりますか。", "translation": "What day of the week does it start?", "id": "kanjibka", "meaning": "begin", "on": "シ", "kun": "はじめる", "strokes": 8, "also": "始める", "alsoKana": "はじめる", "alsoGloss": "to begin"},
      {"character": "終", "word": "終わります", "reading": "おわります", "gloss": "finish", "example": "きょうは早く終わります。", "exampleReading": "きょうははやくおわります。", "translation": "We finish early today.", "id": "kanjibkb", "meaning": "end", "on": "シュウ", "kun": "おわる", "strokes": 11, "also": "終了", "alsoKana": "しゅうりょう", "alsoGloss": "end"},
      {"character": "曜", "word": "曜日", "reading": "ようび", "gloss": "day of week", "example": "なん曜日に始まりますか。", "exampleReading": "なんようびにはじまりますか。", "translation": "What day of the week does it start?", "id": "kanjibkc", "meaning": "weekday", "on": "ヨウ", "kun": "", "strokes": 18, "also": "日曜日", "alsoKana": "にちようび", "alsoGloss": "Sunday"},
      {"character": "早", "word": "早く", "reading": "はやく", "gloss": "early", "example": "きょうは早く終わります。", "exampleReading": "きょうははやくおわります。", "translation": "We finish early today.", "id": "kanjibkd", "meaning": "early", "on": "ソウ", "kun": "はやい", "strokes": 6, "also": "早朝", "alsoKana": "そうちょう", "alsoGloss": "early morning"},
    ],
  },
  {
    id: "unit38", level: "N4", title: "Language class",
    tip: "See 羽 above 白 in 習 and picture a bird practising. Compare 教える and 習う from opposite sides of the desk.",
    cards: [
      {"character": "漢", "word": "漢字", "reading": "かんじ", "gloss": "kanji", "example": "せんせいに漢字を習います。", "exampleReading": "せんせいにかんじをならいます。", "translation": "I learn kanji from a teacher.", "id": "kanjibla", "meaning": "Chinese", "on": "カン", "kun": "", "strokes": 13, "also": "漢語", "alsoKana": "かんご", "alsoGloss": "Sino-Japanese word"},
      {"character": "英", "word": "英語", "reading": "えいご", "gloss": "English", "example": "わたしは英語を教えます。", "exampleReading": "わたしはえいごをおしえます。", "translation": "I teach English.", "id": "kanjiblb", "meaning": "English", "on": "エイ", "kun": "", "strokes": 8, "also": "英国", "alsoKana": "えいこく", "alsoGloss": "Britain"},
      {"character": "教", "word": "教えます", "reading": "おしえます", "gloss": "teach", "example": "わたしは英語を教えます。", "exampleReading": "わたしはえいごをおしえます。", "translation": "I teach English.", "id": "kanjiblc", "meaning": "teach", "on": "キョウ", "kun": "おしえる", "strokes": 11, "also": "教室", "alsoKana": "きょうしつ", "alsoGloss": "classroom"},
      {"character": "習", "word": "習います", "reading": "ならいます", "gloss": "learn from someone", "example": "せんせいに漢字を習います。", "exampleReading": "せんせいにかんじをならいます。", "translation": "I learn kanji from a teacher.", "id": "kanjibld", "meaning": "learn", "on": "シュウ", "kun": "ならう", "strokes": 11, "also": "練習", "alsoKana": "れんしゅう", "alsoGloss": "practice"},
    ],
  },
  {
    id: "unit39", level: "N4", title: "Asking questions",
    tip: "Find a mouth 口 between the gates in 問. Ask a 質問 and solve a 問題.",
    cards: [
      {"character": "質", "word": "質問", "reading": "しつもん", "gloss": "question", "example": "宿題の問題について質問します。", "exampleReading": "しゅくだいのもんだいについてしつもんします。", "translation": "I ask about a homework problem.", "id": "kanjibma", "meaning": "quality / question", "on": "シツ", "kun": "", "strokes": 15, "also": "品質", "alsoKana": "ひんしつ", "alsoGloss": "quality"},
      {"character": "問", "word": "問題", "reading": "もんだい", "gloss": "problem", "example": "宿題の問題について質問します。", "exampleReading": "しゅくだいのもんだいについてしつもんします。", "translation": "I ask about a homework problem.", "id": "kanjibmb", "meaning": "ask", "on": "モン", "kun": "とう", "strokes": 11, "also": "問う", "alsoKana": "とう", "alsoGloss": "to ask"},
      {"character": "答", "word": "答え", "reading": "こたえ", "gloss": "answer", "example": "答えはなんですか。", "exampleReading": "こたえはなんですか。", "translation": "What is the answer?", "id": "kanjibmc", "meaning": "answer", "on": "トウ", "kun": "こたえ", "strokes": 12, "also": "回答", "alsoKana": "かいとう", "alsoGloss": "reply"},
      {"character": "題", "word": "宿題", "reading": "しゅくだい", "gloss": "homework", "example": "宿題の問題について質問します。", "exampleReading": "しゅくだいのもんだいについてしつもんします。", "translation": "I ask about a homework problem.", "id": "kanjibmd", "meaning": "topic", "on": "ダイ", "kun": "", "strokes": 18, "also": "話題", "alsoKana": "わだい", "alsoGloss": "topic"},
    ],
  },
  {
    id: "unit40", level: "N4", title: "Exam week",
    tip: "The speech shape 言 in 試 suggests an oral test. Read 強 as きょう in 勉強 but つよ in 強い.",
    cards: [
      {"character": "試", "word": "試合", "reading": "しあい", "gloss": "match", "example": "試合のあいては強いです。", "exampleReading": "しあいのあいてはつよいです。", "translation": "Our opponent in the match is strong.", "id": "kanjibna", "meaning": "try", "on": "シ", "kun": "ためす", "strokes": 13, "also": "試す", "alsoKana": "ためす", "alsoGloss": "to try"},
      {"character": "験", "word": "試験", "reading": "しけん", "gloss": "exam", "example": "試験のために勉強します。", "exampleReading": "しけんのためにべんきょうします。", "translation": "I study for the exam.", "id": "kanjibnb", "meaning": "test", "on": "ケン", "kun": "", "strokes": 18, "also": "経験", "alsoKana": "けいけん", "alsoGloss": "experience"},
      {"character": "勉", "word": "勉強", "reading": "べんきょう", "gloss": "study", "example": "試験のために勉強します。", "exampleReading": "しけんのためにべんきょうします。", "translation": "I study for the exam.", "id": "kanjibnc", "meaning": "exertion", "on": "ベン", "kun": "", "strokes": 10, "also": "勉強する", "alsoKana": "べんきょうする", "alsoGloss": "to study"},
      {"character": "強", "word": "強い", "reading": "つよい", "gloss": "strong", "example": "試合のあいては強いです。", "exampleReading": "しあいのあいてはつよいです。", "translation": "Our opponent in the match is strong.", "id": "kanjibnd", "meaning": "strong", "on": "キョウ", "kun": "つよい", "strokes": 11, "also": "強風", "alsoKana": "きょうふう", "alsoGloss": "strong wind"},
    ],
  },
  {
    id: "unit41", level: "N4", title: "Thinking aloud",
    tip: "A field 田 over a heart 心 makes 思. Use と思います for an opinion and 考えます for deliberate thinking.",
    cards: [
      {"character": "知", "word": "知って", "reading": "しって", "gloss": "know", "example": "かれを知っていますか。いいひとだと思います。", "exampleReading": "かれをしっていますか。いいひとだとおもいます。", "translation": "Do you know him? I think he is kind.", "id": "kanjiboa", "meaning": "know", "on": "チ", "kun": "しる", "strokes": 8, "also": "知らせる", "alsoKana": "しらせる", "alsoGloss": "to inform"},
      {"character": "思", "word": "思います", "reading": "おもいます", "gloss": "think", "example": "かれを知っていますか。いいひとだと思います。", "exampleReading": "かれをしっていますか。いいひとだとおもいます。", "translation": "Do you know him? I think he is kind.", "id": "kanjibob", "meaning": "think", "on": "シ", "kun": "おもう", "strokes": 9, "also": "思い出", "alsoKana": "おもいで", "alsoGloss": "memory"},
      {"character": "考", "word": "考えます", "reading": "かんがえます", "gloss": "consider", "example": "よく考えます。それから言います。", "exampleReading": "よくかんがえます。それからいいます。", "translation": "I think carefully and then speak.", "id": "kanjiboc", "meaning": "consider", "on": "コウ", "kun": "かんがえる", "strokes": 6, "also": "考え", "alsoKana": "かんがえ", "alsoGloss": "idea"},
      {"character": "言", "word": "言います", "reading": "いいます", "gloss": "say", "example": "よく考えます。それから言います。", "exampleReading": "よくかんがえます。それからいいます。", "translation": "I think carefully and then speak.", "id": "kanjibod", "meaning": "say", "on": "ゲン", "kun": "いう", "strokes": 7, "also": "言葉", "alsoKana": "ことば", "alsoGloss": "word"},
    ],
  },
  {
    id: "unit42", level: "N4", title: "Reading a text",
    tip: "See 音 over 心 in 意. In 意味, 味 changes from あじ to み.",
    cards: [
      {"character": "文", "word": "文", "reading": "ぶん", "gloss": "sentence", "example": "この文の意味がわかりますか。", "exampleReading": "このぶんのいみがわかりますか。", "translation": "Do you understand this sentence?", "id": "kanjibpa", "meaning": "sentence", "on": "ブン", "kun": "ふみ", "strokes": 4, "also": "作文", "alsoKana": "さくぶん", "alsoGloss": "essay"},
      {"character": "意", "word": "意味", "reading": "いみ", "gloss": "meaning", "example": "この文の意味がわかりますか。", "exampleReading": "このぶんのいみがわかりますか。", "translation": "Do you understand this sentence?", "id": "kanjibpb", "meaning": "idea", "on": "イ", "kun": "", "strokes": 13, "also": "注意", "alsoKana": "ちゅうい", "alsoGloss": "caution"},
      {"character": "味", "word": "味", "reading": "あじ", "gloss": "taste", "example": "この文の意味がわかりますか。", "exampleReading": "このぶんのいみがわかりますか。", "translation": "Do you understand this sentence?", "id": "kanjibpc", "meaning": "taste", "on": "ミ", "kun": "あじ", "strokes": 8, "also": "意味", "alsoKana": "いみ", "alsoGloss": "meaning"},
      {"character": "正", "word": "正しい", "reading": "ただしい", "gloss": "correct", "example": "「味」のよみかたは正しいですか。", "exampleReading": "「あじ」のよみかたはただしいですか。", "translation": "Is the reading of the character for taste correct?", "id": "kanjibpd", "meaning": "correct", "on": "セイ", "kun": "ただしい", "strokes": 5, "also": "正月", "alsoKana": "しょうがつ", "alsoGloss": "New Year"},
    ],
  },
  {
    id: "unit43", level: "N4", title: "At the library",
    tip: "Put yourself on the receiving end of 借りる. Change speakers and say 貸す for the same book.",
    cards: [
      {"character": "図", "word": "地図", "reading": "ちず", "gloss": "map", "example": "図書館で地図を借ります。", "exampleReading": "としょかんでちずをかります。", "translation": "I borrow a map from the library.", "id": "kanjibqa", "meaning": "diagram", "on": "ズ", "kun": "はかる", "strokes": 7, "also": "図書館", "alsoKana": "としょかん", "alsoGloss": "library"},
      {"character": "館", "word": "図書館", "reading": "としょかん", "gloss": "library", "example": "図書館で地図を借ります。", "exampleReading": "としょかんでちずをかります。", "translation": "I borrow a map from the library.", "id": "kanjibqb", "meaning": "hall", "on": "カン", "kun": "やかた", "strokes": 16, "also": "映画館", "alsoKana": "えいがかん", "alsoGloss": "cinema"},
      {"character": "借", "word": "借ります", "reading": "かります", "gloss": "borrow", "example": "図書館で地図を借ります。", "exampleReading": "としょかんでちずをかります。", "translation": "I borrow a map from the library.", "id": "kanjibqc", "meaning": "borrow", "on": "シャク", "kun": "かりる", "strokes": 10, "also": "借金", "alsoKana": "しゃっきん", "alsoGloss": "debt"},
      {"character": "貸", "word": "貸します", "reading": "かします", "gloss": "lend", "example": "ともだちにほんを貸します。", "exampleReading": "ともだちにほんをかします。", "translation": "I lend a book to a friend.", "id": "kanjibqd", "meaning": "lend", "on": "タイ", "kun": "かす", "strokes": 12, "also": "貸し出し", "alsoKana": "かしだし", "alsoGloss": "lending"},
    ],
  },
  {
    id: "unit44", level: "N4", title: "Research",
    tip: "石 on the left of 研 suggests polishing a stone. Attach 者 for a person or 室 for a room.",
    cards: [
      {"character": "研", "word": "研究", "reading": "けんきゅう", "gloss": "research", "example": "研究者は研究室で研究します。", "exampleReading": "けんきゅうしゃはけんきゅうしつでけんきゅうします。", "translation": "The researcher works in the lab.", "id": "kanjibra", "meaning": "polish", "on": "ケン", "kun": "とぐ", "strokes": 9, "also": "研ぐ", "alsoKana": "とぐ", "alsoGloss": "to sharpen"},
      {"character": "究", "word": "研究室", "reading": "けんきゅうしつ", "gloss": "laboratory", "example": "研究者は研究室で研究します。", "exampleReading": "けんきゅうしゃはけんきゅうしつでけんきゅうします。", "translation": "The researcher works in the lab.", "id": "kanjibrb", "meaning": "investigate", "on": "キュウ", "kun": "きわめる", "strokes": 7, "also": "研究", "alsoKana": "けんきゅう", "alsoGloss": "research"},
      {"character": "者", "word": "研究者", "reading": "けんきゅうしゃ", "gloss": "researcher", "example": "研究者は研究室で研究します。", "exampleReading": "けんきゅうしゃはけんきゅうしつでけんきゅうします。", "translation": "The researcher works in the lab.", "id": "kanjibrc", "meaning": "person", "on": "シャ", "kun": "もの", "strokes": 8, "also": "医者", "alsoKana": "いしゃ", "alsoGloss": "doctor"},
      {"character": "室", "word": "教室", "reading": "きょうしつ", "gloss": "classroom", "example": "教室はとなりです。", "exampleReading": "きょうしつはとなりです。", "translation": "The classroom is next door.", "id": "kanjibrd", "meaning": "room", "on": "シツ", "kun": "むろ", "strokes": 9, "also": "和室", "alsoKana": "わしつ", "alsoGloss": "Japanese room"},
    ],
  },
  {
    id: "unit45", level: "N4", title: "Health",
    tip: "Say びょういん in four beats. Compare びよういん, a beauty salon. Look for 心 under 悪.",
    cards: [
      {"character": "病", "word": "病気", "reading": "びょうき", "gloss": "illness", "example": "病気で病院にいきます。", "exampleReading": "びょうきでびょういんにいきます。", "translation": "I go to the hospital because I am ill.", "id": "kanjibsa", "meaning": "illness", "on": "ビョウ", "kun": "やまい", "strokes": 10, "also": "病院", "alsoKana": "びょういん", "alsoGloss": "hospital"},
      {"character": "院", "word": "病院", "reading": "びょういん", "gloss": "hospital", "example": "病気で病院にいきます。", "exampleReading": "びょうきでびょういんにいきます。", "translation": "I go to the hospital because I am ill.", "id": "kanjibsb", "meaning": "institution", "on": "イン", "kun": "", "strokes": 10, "also": "入院", "alsoKana": "にゅういん", "alsoGloss": "hospital admission"},
      {"character": "医", "word": "医者", "reading": "いしゃ", "gloss": "doctor", "example": "きぶんが悪いので、医者にあいます。", "exampleReading": "きぶんがわるいので、いしゃにあいます。", "translation": "I feel unwell, so I see a doctor.", "id": "kanjibsc", "meaning": "medicine", "on": "イ", "kun": "", "strokes": 7, "also": "医学", "alsoKana": "いがく", "alsoGloss": "medicine"},
      {"character": "悪", "word": "悪い", "reading": "わるい", "gloss": "bad", "example": "きぶんが悪いので、医者にあいます。", "exampleReading": "きぶんがわるいので、いしゃにあいます。", "translation": "I feel unwell, so I see a doctor.", "id": "kanjibsd", "meaning": "bad", "on": "アク", "kun": "わるい", "strokes": 11, "also": "悪口", "alsoKana": "わるぐち", "alsoGloss": "badmouthing"},
    ],
  },
  {
    id: "unit46", level: "N4", title: "Feelings",
    tip: "不 can reverse an idea. Compare 安心, relief, and 不安 ふあん, unease.",
    cards: [
      {"character": "心", "word": "心", "reading": "こころ", "gloss": "heart or mind", "example": "心がいたいです。心配です。", "exampleReading": "こころがいたいです。しんぱいです。", "translation": "My heart aches. I am worried.", "id": "kanjibta", "meaning": "heart", "on": "シン", "kun": "こころ", "strokes": 4, "also": "安心", "alsoKana": "あんしん", "alsoGloss": "relief"},
      {"character": "配", "word": "心配", "reading": "しんぱい", "gloss": "worry", "example": "心がいたいです。心配です。", "exampleReading": "こころがいたいです。しんぱいです。", "translation": "My heart aches. I am worried.", "id": "kanjibtb", "meaning": "distribute", "on": "ハイ", "kun": "くばる", "strokes": 10, "also": "配る", "alsoKana": "くばる", "alsoGloss": "to distribute"},
      {"character": "不", "word": "不便", "reading": "ふべん", "gloss": "inconvenient", "example": "ここは不便ですが、あそこは便利です。", "exampleReading": "ここはふべんですが、あそこはべんりです。", "translation": "It is inconvenient here, but it is convenient over there.", "id": "kanjibtc", "meaning": "negation", "on": "フ", "kun": "", "strokes": 4, "also": "不安", "alsoKana": "ふあん", "alsoGloss": "anxiety"},
      {"character": "便", "word": "便利", "reading": "べんり", "gloss": "convenient", "example": "ここは不便ですが、あそこは便利です。", "exampleReading": "ここはふべんですが、あそこはべんりです。", "translation": "It is inconvenient here, but it is convenient over there.", "id": "kanjibtd", "meaning": "convenience", "on": "ベン", "kun": "たより", "strokes": 9, "also": "郵便", "alsoKana": "ゆうびん", "alsoGloss": "mail"},
    ],
  },
  {
    id: "unit47", level: "N4", title: "Colour and light",
    tip: "Put 日 and 月 together for 明. Compare 青い with 赤い あかい and 明るい あかるい.",
    cards: [
      {"character": "青", "word": "青い", "reading": "あおい", "gloss": "blue", "example": "青い色がすきです。", "exampleReading": "あおいいろがすきです。", "translation": "I like blue.", "id": "kanjibua", "meaning": "blue", "on": "セイ", "kun": "あお", "strokes": 8, "also": "青年", "alsoKana": "せいねん", "alsoGloss": "youth"},
      {"character": "色", "word": "色", "reading": "いろ", "gloss": "colour", "example": "青い色がすきです。", "exampleReading": "あおいいろがすきです。", "translation": "I like blue.", "id": "kanjibub", "meaning": "colour", "on": "ショク", "kun": "いろ", "strokes": 6, "also": "茶色", "alsoKana": "ちゃいろ", "alsoGloss": "brown"},
      {"character": "明", "word": "明るい", "reading": "あかるい", "gloss": "bright", "example": "ひるは明るいですが、よるは暗いです。", "exampleReading": "ひるはあかるいですが、よるはくらいです。", "translation": "It is bright by day but dark at night.", "id": "kanjibuc", "meaning": "bright", "on": "メイ", "kun": "あかるい", "strokes": 8, "also": "明日", "alsoKana": "あした", "alsoGloss": "tomorrow"},
      {"character": "暗", "word": "暗い", "reading": "くらい", "gloss": "dark", "example": "ひるは明るいですが、よるは暗いです。", "exampleReading": "ひるはあかるいですが、よるはくらいです。", "translation": "It is bright by day but dark at night.", "id": "kanjibud", "meaning": "dark", "on": "アン", "kun": "くらい", "strokes": 13, "also": "暗記", "alsoKana": "あんき", "alsoGloss": "memorisation"},
    ],
  },
  {
    id: "unit48", level: "N4", title: "The natural world",
    tip: "The water dots 氵 link 海 and 洋. Look for 毎 on the right in 海.",
    cards: [
      {"character": "海", "word": "海", "reading": "うみ", "gloss": "sea", "example": "太平洋はせかいでいちばんおおきい海です。", "exampleReading": "たいへいようはせかいでいちばんおおきいうみです。", "translation": "The Pacific is the largest ocean in the world.", "id": "kanjibva", "meaning": "sea", "on": "カイ", "kun": "うみ", "strokes": 9, "also": "海外", "alsoKana": "かいがい", "alsoGloss": "overseas"},
      {"character": "洋", "word": "太平洋", "reading": "たいへいよう", "gloss": "Pacific Ocean", "example": "太平洋はせかいでいちばんおおきい海です。", "exampleReading": "たいへいようはせかいでいちばんおおきいうみです。", "translation": "The Pacific is the largest ocean in the world.", "id": "kanjibvb", "meaning": "ocean", "on": "ヨウ", "kun": "", "strokes": 9, "also": "洋服", "alsoKana": "ようふく", "alsoGloss": "Western clothes"},
      {"character": "地", "word": "地球", "reading": "ちきゅう", "gloss": "Earth", "example": "地球のことを世界のひととはなします。", "exampleReading": "ちきゅうのことをせかいのひととはなします。", "translation": "I talk about Earth with people around the world.", "id": "kanjibvc", "meaning": "ground", "on": "チ", "kun": "", "strokes": 6, "also": "地下鉄", "alsoKana": "ちかてつ", "alsoGloss": "subway"},
      {"character": "世", "word": "世界", "reading": "せかい", "gloss": "world", "example": "地球のことを世界のひととはなします。", "exampleReading": "ちきゅうのことをせかいのひととはなします。", "translation": "I talk about Earth with people around the world.", "id": "kanjibvd", "meaning": "world / age", "on": "セイ", "kun": "よ", "strokes": 5, "also": "世話", "alsoKana": "せわ", "alsoGloss": "care"},
    ],
  },
  {
    id: "unit49", level: "N4", title: "In the garden",
    tip: "One dot turns 大 into 犬. Compare 牛 with 午 in 午前 by checking whether the vertical stroke sticks out.",
    cards: [
      {"character": "花", "word": "花", "reading": "はな", "gloss": "flower", "example": "花のそばに鳥がいます。", "exampleReading": "はなのそばにとりがいます。", "translation": "There is a bird by the flowers.", "id": "kanjibwa", "meaning": "flower", "on": "カ", "kun": "はな", "strokes": 7, "also": "花火", "alsoKana": "はなび", "alsoGloss": "fireworks"},
      {"character": "鳥", "word": "鳥", "reading": "とり", "gloss": "bird", "example": "花のそばに鳥がいます。", "exampleReading": "はなのそばにとりがいます。", "translation": "There is a bird by the flowers.", "id": "kanjibwb", "meaning": "bird", "on": "チョウ", "kun": "とり", "strokes": 11, "also": "小鳥", "alsoKana": "ことり", "alsoGloss": "little bird"},
      {"character": "犬", "word": "犬", "reading": "いぬ", "gloss": "dog", "example": "犬は牛をみています。", "exampleReading": "いぬはうしをみています。", "translation": "The dog is watching the cow.", "id": "kanjibwc", "meaning": "dog", "on": "ケン", "kun": "いぬ", "strokes": 4, "also": "子犬", "alsoKana": "こいぬ", "alsoGloss": "puppy"},
      {"character": "牛", "word": "牛", "reading": "うし", "gloss": "cow", "example": "犬は牛をみています。", "exampleReading": "いぬはうしをみています。", "translation": "The dog is watching the cow.", "id": "kanjibwd", "meaning": "cow", "on": "ギュウ", "kun": "うし", "strokes": 4, "also": "牛肉", "alsoKana": "ぎゅうにく", "alsoGloss": "beef"},
    ],
  },
  {
    id: "unit50", level: "N4", title: "Meals",
    tip: "Find the four dots under 魚 like a tail. Learn the polite お together with 茶.",
    cards: [
      {"character": "魚", "word": "魚", "reading": "さかな", "gloss": "fish", "example": "ご飯と魚をたべます。", "exampleReading": "ごはんとさかなをたべます。", "translation": "I eat rice and fish.", "id": "kanjibxa", "meaning": "fish", "on": "ギョ", "kun": "さかな", "strokes": 11, "also": "金魚", "alsoKana": "きんぎょ", "alsoGloss": "goldfish"},
      {"character": "肉", "word": "肉", "reading": "にく", "gloss": "meat", "example": "肉もすきです。お茶をください。", "exampleReading": "にくもすきです。おちゃをください。", "translation": "I like meat too. Tea, please.", "id": "kanjibxb", "meaning": "meat", "on": "ニク", "kun": "", "strokes": 6, "also": "牛肉", "alsoKana": "ぎゅうにく", "alsoGloss": "beef"},
      {"character": "飯", "word": "ご飯", "reading": "ごはん", "gloss": "cooked rice or meal", "example": "ご飯と魚をたべます。", "exampleReading": "ごはんとさかなをたべます。", "translation": "I eat rice and fish.", "id": "kanjibxc", "meaning": "meal", "on": "ハン", "kun": "めし", "strokes": 12, "also": "朝ご飯", "alsoKana": "あさごはん", "alsoGloss": "breakfast"},
      {"character": "茶", "word": "お茶", "reading": "おちゃ", "gloss": "tea", "example": "肉もすきです。お茶をください。", "exampleReading": "にくもすきです。おちゃをください。", "translation": "I like meat too. Tea, please.", "id": "kanjibxd", "meaning": "tea", "on": "チャ", "kun": "", "strokes": 9, "also": "紅茶", "alsoKana": "こうちゃ", "alsoGloss": "black tea"},
    ],
  },
  {
    id: "unit51", level: "N4", title: "Eating out",
    tip: "The roof in 堂 suggests a hall. 米 in 料 can remind you of rice in a dish. 料金 りょうきん means a fee.",
    cards: [
      {"character": "昼", "word": "昼", "reading": "ひる", "gloss": "noon", "example": "昼は食堂でたべます。", "exampleReading": "ひるはしょくどうでたべます。", "translation": "I eat at the dining hall at noon.", "id": "kanjibya", "meaning": "daytime", "on": "チュウ", "kun": "ひる", "strokes": 9, "also": "昼休み", "alsoKana": "ひるやすみ", "alsoGloss": "lunch break"},
      {"character": "夕", "word": "夕方", "reading": "ゆうがた", "gloss": "early evening", "example": "夕方、うちで料理をします。", "exampleReading": "ゆうがた、うちでりょうりをします。", "translation": "In the evening I cook at home.", "id": "kanjibyb", "meaning": "evening", "on": "セキ", "kun": "ゆう", "strokes": 3, "also": "夕食", "alsoKana": "ゆうしょく", "alsoGloss": "evening meal"},
      {"character": "堂", "word": "食堂", "reading": "しょくどう", "gloss": "dining hall", "example": "昼は食堂でたべます。", "exampleReading": "ひるはしょくどうでたべます。", "translation": "I eat at the dining hall at noon.", "id": "kanjibyc", "meaning": "hall", "on": "ドウ", "kun": "", "strokes": 11, "also": "講堂", "alsoKana": "こうどう", "alsoGloss": "auditorium"},
      {"character": "料", "word": "料理", "reading": "りょうり", "gloss": "cooking or dish", "example": "夕方、うちで料理をします。", "exampleReading": "ゆうがた、うちでりょうりをします。", "translation": "In the evening I cook at home.", "id": "kanjibyd", "meaning": "fee / material", "on": "リョウ", "kun": "", "strokes": 10, "also": "料金", "alsoKana": "りょうきん", "alsoGloss": "fee"},
    ],
  },
  {
    id: "unit52", level: "N4", title: "At a shop",
    tip: "Stack three mouths 口 to remember 品. Change 本 to 花 to turn the bookstore into a flower shop.",
    cards: [
      {"character": "売", "word": "売ります", "reading": "うります", "gloss": "sell", "example": "この商品を売ります。", "exampleReading": "このしょうひんをうります。", "translation": "I sell this product.", "id": "kanjibza", "meaning": "sell", "on": "バイ", "kun": "うる", "strokes": 7, "also": "売店", "alsoKana": "ばいてん", "alsoGloss": "kiosk"},
      {"character": "品", "word": "商品", "reading": "しょうひん", "gloss": "product", "example": "この商品を売ります。", "exampleReading": "このしょうひんをうります。", "translation": "I sell this product.", "id": "kanjibzb", "meaning": "goods", "on": "ヒン", "kun": "しな", "strokes": 9, "also": "品物", "alsoKana": "しなもの", "alsoGloss": "goods"},
      {"character": "物", "word": "買い物", "reading": "かいもの", "gloss": "shopping", "example": "本屋で買い物をします。", "exampleReading": "ほんやでかいものをします。", "translation": "I shop at a bookstore.", "id": "kanjibzc", "meaning": "thing", "on": "ブツ", "kun": "もの", "strokes": 8, "also": "動物", "alsoKana": "どうぶつ", "alsoGloss": "animal"},
      {"character": "屋", "word": "本屋", "reading": "ほんや", "gloss": "bookshop", "example": "本屋で買い物をします。", "exampleReading": "ほんやでかいものをします。", "translation": "I shop at a bookstore.", "id": "kanjibzd", "meaning": "shop / roof", "on": "オク", "kun": "や", "strokes": 9, "also": "部屋", "alsoKana": "へや", "alsoGloss": "room"},
    ],
  },
  {
    id: "unit53", level: "N4", title: "Changing clothes",
    tip: "Compare the hand 扌 in 持 with the walking shape 彳 in 待. Hold something as you say 持つ.",
    cards: [
      {"character": "服", "word": "服", "reading": "ふく", "gloss": "clothes", "example": "この服は軽いです。", "exampleReading": "このふくはかるいです。", "translation": "These clothes are light.", "id": "kanjicaa", "meaning": "clothes", "on": "フク", "kun": "", "strokes": 8, "also": "洋服", "alsoKana": "ようふく", "alsoGloss": "Western clothes"},
      {"character": "持", "word": "持ちます", "reading": "もちます", "gloss": "hold or carry", "example": "重いかばんを持ちます。", "exampleReading": "おもいかばんをもちます。", "translation": "I carry a heavy bag.", "id": "kanjicab", "meaning": "hold", "on": "ジ", "kun": "もつ", "strokes": 9, "also": "気持ち", "alsoKana": "きもち", "alsoGloss": "feeling"},
      {"character": "重", "word": "重い", "reading": "おもい", "gloss": "heavy", "example": "重いかばんを持ちます。", "exampleReading": "おもいかばんをもちます。", "translation": "I carry a heavy bag.", "id": "kanjicac", "meaning": "heavy", "on": "ジュウ", "kun": "おもい", "strokes": 9, "also": "体重", "alsoKana": "たいじゅう", "alsoGloss": "body weight"},
      {"character": "軽", "word": "軽い", "reading": "かるい", "gloss": "light in weight", "example": "この服は軽いです。", "exampleReading": "このふくはかるいです。", "translation": "These clothes are light.", "id": "kanjicad", "meaning": "light", "on": "ケイ", "kun": "かるい", "strokes": 12, "also": "軽食", "alsoKana": "けいしょく", "alsoGloss": "light meal"},
    ],
  },
  {
    id: "unit54", level: "N4", title: "Money matters",
    tip: "Metal 金 on the left of 銀 suggests silver. Read 時計 as a unit rather than predicting the sound of 計.",
    cards: [
      {"character": "銀", "word": "銀行", "reading": "ぎんこう", "gloss": "bank", "example": "銀行からおかねを送ります。", "exampleReading": "ぎんこうからおかねをおくります。", "translation": "I send money from the bank.", "id": "kanjicba", "meaning": "silver", "on": "ギン", "kun": "", "strokes": 14, "also": "銀", "alsoKana": "ぎん", "alsoGloss": "silver"},
      {"character": "代", "word": "代", "reading": "だい", "gloss": "charge", "example": "これはとけいの代です。時計をかいました。", "exampleReading": "これはとけいのだいです。とけいをかいました。", "translation": "This is payment for the watch. I bought a watch.", "id": "kanjicbb", "meaning": "generation / fee", "on": "ダイ", "kun": "かわる", "strokes": 5, "also": "時代", "alsoKana": "じだい", "alsoGloss": "era"},
      {"character": "計", "word": "時計", "reading": "とけい", "gloss": "clock or watch", "example": "これはとけいの代です。時計をかいました。", "exampleReading": "これはとけいのだいです。とけいをかいました。", "translation": "This is payment for the watch. I bought a watch.", "id": "kanjicbc", "meaning": "measure", "on": "ケイ", "kun": "はかる", "strokes": 9, "also": "計画", "alsoKana": "けいかく", "alsoGloss": "plan"},
      {"character": "送", "word": "送ります", "reading": "おくります", "gloss": "send", "example": "銀行からおかねを送ります。", "exampleReading": "ぎんこうからおかねをおくります。", "translation": "I send money from the bank.", "id": "kanjicbd", "meaning": "send", "on": "ソウ", "kun": "おくる", "strokes": 9, "also": "放送", "alsoKana": "ほうそう", "alsoGloss": "broadcast"},
    ],
  },
  {
    id: "unit55", level: "N4", title: "Art supplies",
    tip: "Find the blade 刀 in 切. Attach the object with を, as in 紙を切る.",
    cards: [
      {"character": "紙", "word": "紙", "reading": "かみ", "gloss": "paper", "example": "紙を切ります。カードを作ります。", "exampleReading": "かみをきります。カードをつくります。", "translation": "I cut paper. I make a card.", "id": "kanjicca", "meaning": "paper", "on": "シ", "kun": "かみ", "strokes": 10, "also": "手紙", "alsoKana": "てがみ", "alsoGloss": "letter"},
      {"character": "切", "word": "切ります", "reading": "きります", "gloss": "cut", "example": "紙を切ります。カードを作ります。", "exampleReading": "かみをきります。カードをつくります。", "translation": "I cut paper. I make a card.", "id": "kanjiccb", "meaning": "cut", "on": "セツ", "kun": "きる", "strokes": 4, "also": "切符", "alsoKana": "きっぷ", "alsoGloss": "ticket"},
      {"character": "使", "word": "使います", "reading": "つかいます", "gloss": "use", "example": "はさみを使います。", "exampleReading": "はさみをつかいます。", "translation": "I use scissors.", "id": "kanjiccc", "meaning": "use", "on": "シ", "kun": "つかう", "strokes": 8, "also": "大使館", "alsoKana": "たいしかん", "alsoGloss": "embassy"},
      {"character": "作", "word": "作ります", "reading": "つくります", "gloss": "make", "example": "紙を切ります。カードを作ります。", "exampleReading": "かみをきります。カードをつくります。", "translation": "I cut paper. I make a card.", "id": "kanjiccd", "meaning": "make", "on": "サク", "kun": "つくる", "strokes": 7, "also": "作文", "alsoKana": "さくぶん", "alsoGloss": "essay"},
    ],
  },
  {
    id: "unit56", level: "N4", title: "Taking photos",
    tip: "Picture the frame around the image in 画. 真 is しん in 写真 but ま in 真ん中.",
    cards: [
      {"character": "写", "word": "写真", "reading": "しゃしん", "gloss": "photo", "example": "写真の真ん中にねこがいます。", "exampleReading": "しゃしんのまんなかにねこがいます。", "translation": "A cat is in the middle of the photo.", "id": "kanjicda", "meaning": "copy", "on": "シャ", "kun": "うつす", "strokes": 5, "also": "写す", "alsoKana": "うつす", "alsoGloss": "to copy"},
      {"character": "真", "word": "真ん中", "reading": "まんなか", "gloss": "centre", "example": "写真の真ん中にねこがいます。", "exampleReading": "しゃしんのまんなかにねこがいます。", "translation": "A cat is in the middle of the photo.", "id": "kanjicdb", "meaning": "true", "on": "シン", "kun": "ま", "strokes": 10, "also": "写真", "alsoKana": "しゃしん", "alsoGloss": "photo"},
      {"character": "映", "word": "映画", "reading": "えいが", "gloss": "movie", "example": "おおきい画面で映画をみます。", "exampleReading": "おおきいがめんでえいがをみます。", "translation": "I watch a film on a big screen.", "id": "kanjicdc", "meaning": "project", "on": "エイ", "kun": "うつる", "strokes": 9, "also": "映る", "alsoKana": "うつる", "alsoGloss": "to be reflected"},
      {"character": "画", "word": "画面", "reading": "がめん", "gloss": "screen", "example": "おおきい画面で映画をみます。", "exampleReading": "おおきいがめんでえいがをみます。", "translation": "I watch a film on a big screen.", "id": "kanjicdd", "meaning": "picture", "on": "ガ", "kun": "", "strokes": 8, "also": "映画", "alsoKana": "えいが", "alsoGloss": "movie"},
    ],
  },
  {
    id: "unit57", level: "N4", title: "Music",
    tip: "Use 音 for a sound and 声 for a voice. Compare 音楽 with 楽しい たのしい, enjoyable.",
    cards: [
      {"character": "音", "word": "音", "reading": "おと", "gloss": "sound", "example": "ピアノの音がします。音楽がすきです。", "exampleReading": "ピアノのおとがします。おんがくがすきです。", "translation": "I hear a piano. I like music.", "id": "kanjicea", "meaning": "sound", "on": "オン", "kun": "おと", "strokes": 9, "also": "発音", "alsoKana": "はつおん", "alsoGloss": "pronunciation"},
      {"character": "楽", "word": "音楽", "reading": "おんがく", "gloss": "music", "example": "ピアノの音がします。音楽がすきです。", "exampleReading": "ピアノのおとがします。おんがくがすきです。", "translation": "I hear a piano. I like music.", "id": "kanjiceb", "meaning": "music / fun", "on": "ガク", "kun": "たのしい", "strokes": 13, "also": "楽しい", "alsoKana": "たのしい", "alsoGloss": "enjoyable"},
      {"character": "歌", "word": "歌", "reading": "うた", "gloss": "song", "example": "きれいな声で歌をうたいます。", "exampleReading": "きれいなこえでうたをうたいます。", "translation": "She sings a song in a beautiful voice.", "id": "kanjicec", "meaning": "song", "on": "カ", "kun": "うた", "strokes": 14, "also": "歌手", "alsoKana": "かしゅ", "alsoGloss": "singer"},
      {"character": "声", "word": "声", "reading": "こえ", "gloss": "voice", "example": "きれいな声で歌をうたいます。", "exampleReading": "きれいなこえでうたをうたいます。", "translation": "She sings a song in a beautiful voice.", "id": "kanjiced", "meaning": "voice", "on": "セイ", "kun": "こえ", "strokes": 7, "also": "音声", "alsoKana": "おんせい", "alsoGloss": "audio"},
    ],
  },
  {
    id: "unit58", level: "N4", title: "Postcards",
    tip: "Draw four plots inside 田. Read 元 as もと in 地元 and げん in 元気.",
    cards: [
      {"character": "田", "word": "田んぼ", "reading": "たんぼ", "gloss": "rice field", "example": "田んぼがみえます。", "exampleReading": "たんぼがみえます。", "translation": "I can see rice fields.", "id": "kanjicfa", "meaning": "rice field", "on": "デン", "kun": "た", "strokes": 5, "also": "水田", "alsoKana": "すいでん", "alsoGloss": "rice paddy"},
      {"character": "京", "word": "東京", "reading": "とうきょう", "gloss": "Tokyo", "example": "東京から地元に帰ります。", "exampleReading": "とうきょうからじもとにかえります。", "translation": "I return home from Tokyo.", "id": "kanjicfb", "meaning": "capital", "on": "キョウ", "kun": "", "strokes": 8, "also": "京都", "alsoKana": "きょうと", "alsoGloss": "Kyoto"},
      {"character": "元", "word": "地元", "reading": "じもと", "gloss": "hometown", "example": "東京から地元に帰ります。", "exampleReading": "とうきょうからじもとにかえります。", "translation": "I return home from Tokyo.", "id": "kanjicfc", "meaning": "origin", "on": "ゲン", "kun": "もと", "strokes": 4, "also": "元気", "alsoKana": "げんき", "alsoGloss": "well"},
      {"character": "帰", "word": "帰ります", "reading": "かえります", "gloss": "go back", "example": "東京から地元に帰ります。", "exampleReading": "とうきょうからじもとにかえります。", "translation": "I return home from Tokyo.", "id": "kanjicfd", "meaning": "return", "on": "キ", "kun": "かえる", "strokes": 10, "also": "帰国", "alsoKana": "きこく", "alsoGloss": "return home"},
    ],
  },
  {
    id: "unit59", level: "N4", title: "Directions in town",
    tip: "Add 方 to the verb stem for a method. 読み方 よみかた is how to read. Listen for ど in 台所.",
    cards: [
      {"character": "方", "word": "行き方", "reading": "いきかた", "gloss": "how to get there", "example": "あの建物への行き方をおしえてください。", "exampleReading": "あのたてものへのいきかたをおしえてください。", "translation": "Please tell me how to get to that building.", "id": "kanjicga", "meaning": "direction", "on": "ホウ", "kun": "かた", "strokes": 4, "also": "夕方", "alsoKana": "ゆうがた", "alsoGloss": "evening"},
      {"character": "台", "word": "台所", "reading": "だいどころ", "gloss": "kitchen", "example": "台所は二階です。", "exampleReading": "だいどころはにかいです。", "translation": "The kitchen is on the second floor.", "id": "kanjicgb", "meaning": "stand / base", "on": "ダイ", "kun": "", "strokes": 5, "also": "一台", "alsoKana": "いちだい", "alsoGloss": "one machine"},
      {"character": "建", "word": "建物", "reading": "たてもの", "gloss": "building", "example": "あの建物への行き方をおしえてください。", "exampleReading": "あのたてものへのいきかたをおしえてください。", "translation": "Please tell me how to get to that building.", "id": "kanjicgc", "meaning": "build", "on": "ケン", "kun": "たてる", "strokes": 9, "also": "建てる", "alsoKana": "たてる", "alsoGloss": "to build"},
      {"character": "階", "word": "二階", "reading": "にかい", "gloss": "second floor", "example": "台所は二階です。", "exampleReading": "だいどころはにかいです。", "translation": "The kitchen is on the second floor.", "id": "kanjicgd", "meaning": "floor", "on": "カイ", "kun": "", "strokes": 12, "also": "一階", "alsoKana": "いっかい", "alsoGloss": "first floor"},
    ],
  },
  {
    id: "unit60", level: "N4", title: "Sharing a room",
    tip: "Compare 同じ部屋 with 別の部屋. Notice how only the latter needs の. 主人 is a traditional term.",
    cards: [
      {"character": "同", "word": "同じ", "reading": "おなじ", "gloss": "same", "example": "主人と同じへやです。", "exampleReading": "しゅじんとおなじへやです。", "translation": "I share a room with my husband.", "id": "kanjicha", "meaning": "same", "on": "ドウ", "kun": "おなじ", "strokes": 6, "also": "同時", "alsoKana": "どうじ", "alsoGloss": "simultaneously"},
      {"character": "別", "word": "別", "reading": "べつ", "gloss": "separate", "example": "ともだちは別のへやです。ここは有名です。", "exampleReading": "ともだちはべつのへやです。ここはゆうめいです。", "translation": "My friend has a separate room. This place is famous.", "id": "kanjichb", "meaning": "separate", "on": "ベツ", "kun": "わかれる", "strokes": 7, "also": "特別", "alsoKana": "とくべつ", "alsoGloss": "special"},
      {"character": "主", "word": "主人", "reading": "しゅじん", "gloss": "my husband", "example": "主人と同じへやです。", "exampleReading": "しゅじんとおなじへやです。", "translation": "I share a room with my husband.", "id": "kanjichc", "meaning": "master", "on": "シュ", "kun": "ぬし", "strokes": 5, "also": "主に", "alsoKana": "おもに", "alsoGloss": "mainly"},
      {"character": "有", "word": "有名", "reading": "ゆうめい", "gloss": "famous", "example": "ともだちは別のへやです。ここは有名です。", "exampleReading": "ともだちはべつのへやです。ここはゆうめいです。", "translation": "My friend has a separate room. This place is famous.", "id": "kanjichd", "meaning": "exist", "on": "ユウ", "kun": "ある", "strokes": 6, "also": "有る", "alsoKana": "ある", "alsoGloss": "to exist"},
    ],
  },
  {
    id: "unit61", level: "N4", title: "Science club",
    tip: "度 can count occurrences or degrees. Compare 一度 いちど, once, and 十度 じゅうど, ten degrees.",
    cards: [
      {"character": "理", "word": "理科", "reading": "りか", "gloss": "science", "example": "理科のじかんに野外の温度をはかります。", "exampleReading": "りかのじかんにやがいのおんどをはかります。", "translation": "In science class we measure the outdoor temperature.", "id": "kanjicia", "meaning": "reason", "on": "リ", "kun": "", "strokes": 11, "also": "料理", "alsoKana": "りょうり", "alsoGloss": "cooking"},
      {"character": "界", "word": "世界中", "reading": "せかいじゅう", "gloss": "around the world", "example": "世界中のきこうをしらべます。", "exampleReading": "せかいじゅうのきこうをしらべます。", "translation": "We investigate world climates.", "id": "kanjicib", "meaning": "realm", "on": "カイ", "kun": "", "strokes": 9, "also": "世界", "alsoKana": "せかい", "alsoGloss": "world"},
      {"character": "野", "word": "野外", "reading": "やがい", "gloss": "outdoors", "example": "理科のじかんに野外の温度をはかります。", "exampleReading": "りかのじかんにやがいのおんどをはかります。", "translation": "In science class we measure the outdoor temperature.", "id": "kanjicic", "meaning": "field", "on": "ヤ", "kun": "の", "strokes": 11, "also": "野菜", "alsoKana": "やさい", "alsoGloss": "vegetables"},
      {"character": "度", "word": "温度", "reading": "おんど", "gloss": "temperature", "example": "理科のじかんに野外の温度をはかります。", "exampleReading": "りかのじかんにやがいのおんどをはかります。", "translation": "In science class we measure the outdoor temperature.", "id": "kanjicid", "meaning": "degree", "on": "ド", "kun": "たび", "strokes": 9, "also": "今度", "alsoKana": "こんど", "alsoGloss": "next time"},
    ],
  },
  {
    id: "unit62", level: "N4", title: "Looking back",
    tip: "Pair 以前 with 以後 いご, from then on. Read 誕生日 as three parts, たん・じょう・び.",
    cards: [
      {"character": "去", "word": "去年", "reading": "きょねん", "gloss": "last year", "example": "去年、ねこが死にました。", "exampleReading": "きょねん、ねこがしにました。", "translation": "Last year a cat died.", "id": "kanjicja", "meaning": "past", "on": "キョ", "kun": "さる", "strokes": 5, "also": "過去", "alsoKana": "かこ", "alsoGloss": "past"},
      {"character": "以", "word": "以前", "reading": "いぜん", "gloss": "before", "example": "それ以前のしゃしんです。ねこの誕生日です。", "exampleReading": "それいぜんのしゃしんです。ねこのたんじょうびです。", "translation": "This earlier photo shows the cat’s birthday.", "id": "kanjicjb", "meaning": "from / by", "on": "イ", "kun": "", "strokes": 5, "also": "以上", "alsoKana": "いじょう", "alsoGloss": "at least"},
      {"character": "死", "word": "死にました", "reading": "しにました", "gloss": "died", "example": "去年、ねこが死にました。", "exampleReading": "きょねん、ねこがしにました。", "translation": "Last year a cat died.", "id": "kanjicjc", "meaning": "death", "on": "シ", "kun": "しぬ", "strokes": 6, "also": "死", "alsoKana": "し", "alsoGloss": "death"},
      {"character": "誕", "word": "誕生日", "reading": "たんじょうび", "gloss": "birthday", "example": "それ以前のしゃしんです。ねこの誕生日です。", "exampleReading": "それいぜんのしゃしんです。ねこのたんじょうびです。", "translation": "This earlier photo shows the cat’s birthday.", "id": "kanjicjd", "meaning": "birth", "on": "タン", "kun": "", "strokes": 15, "also": "誕生", "alsoKana": "たんじょう", "alsoGloss": "birth"},
    ],
  },
  {
    id: "unit63", level: "N4", title: "Morning routine",
    tip: "Both 開 and 閉 have gateposts. Compare 窓を開ける with 窓が開く あく, the window opens.",
    cards: [
      {"character": "起", "word": "起きます", "reading": "おきます", "gloss": "wake up", "example": "あさ起きます。かおを洗います。", "exampleReading": "あさおきます。かおをあらいます。", "translation": "I wake up in the morning. I wash my face.", "id": "kanjicka", "meaning": "rise", "on": "キ", "kun": "おきる", "strokes": 10, "also": "起こす", "alsoKana": "おこす", "alsoGloss": "to wake someone"},
      {"character": "開", "word": "開けます", "reading": "あけます", "gloss": "open", "example": "まどを開けます。よるは閉めます。", "exampleReading": "まどをあけます。よるはしめます。", "translation": "I open the window and close it at night.", "id": "kanjickb", "meaning": "open", "on": "カイ", "kun": "あける", "strokes": 12, "also": "開く", "alsoKana": "あく", "alsoGloss": "to open"},
      {"character": "閉", "word": "閉めます", "reading": "しめます", "gloss": "close", "example": "まどを開けます。よるは閉めます。", "exampleReading": "まどをあけます。よるはしめます。", "translation": "I open the window and close it at night.", "id": "kanjickc", "meaning": "close", "on": "ヘイ", "kun": "しめる", "strokes": 11, "also": "閉まる", "alsoKana": "しまる", "alsoGloss": "to close"},
      {"character": "洗", "word": "洗います", "reading": "あらいます", "gloss": "wash", "example": "あさ起きます。かおを洗います。", "exampleReading": "あさおきます。かおをあらいます。", "translation": "I wake up in the morning. I wash my face.", "id": "kanjickd", "meaning": "wash", "on": "セン", "kun": "あらう", "strokes": 9, "also": "洗濯", "alsoKana": "せんたく", "alsoGloss": "laundry"},
    ],
  },
  {
    id: "unit64", level: "N4", title: "Travel advice",
    tip: "Listen for りょ as a single beat in 旅行. Link 注文 to 注意 ちゅうい, caution, through the shared ちゅう.",
    cards: [
      {"character": "旅", "word": "旅行", "reading": "りょこう", "gloss": "travel", "example": "旅行ちゅうにおみやげを注文します。", "exampleReading": "りょこうちゅうにおみやげをちゅうもんします。", "translation": "I order souvenirs during the trip.", "id": "kanjicla", "meaning": "journey", "on": "リョ", "kun": "たび", "strokes": 10, "also": "旅", "alsoKana": "たび", "alsoGloss": "journey"},
      {"character": "風", "word": "風", "reading": "かぜ", "gloss": "wind", "example": "つよい風は危ないです。", "exampleReading": "つよいかぜはあぶないです。", "translation": "Strong winds are dangerous.", "id": "kanjiclb", "meaning": "wind", "on": "フウ", "kun": "かぜ", "strokes": 9, "also": "台風", "alsoKana": "たいふう", "alsoGloss": "typhoon"},
      {"character": "注", "word": "注文", "reading": "ちゅうもん", "gloss": "order", "example": "旅行ちゅうにおみやげを注文します。", "exampleReading": "りょこうちゅうにおみやげをちゅうもんします。", "translation": "I order souvenirs during the trip.", "id": "kanjiclc", "meaning": "pour / attention", "on": "チュウ", "kun": "そそぐ", "strokes": 8, "also": "注意", "alsoKana": "ちゅうい", "alsoGloss": "caution"},
      {"character": "危", "word": "危ない", "reading": "あぶない", "gloss": "dangerous", "example": "つよい風は危ないです。", "exampleReading": "つよいかぜはあぶないです。", "translation": "Strong winds are dangerous.", "id": "kanjicld", "meaning": "danger", "on": "キ", "kun": "あぶない", "strokes": 6, "also": "危険", "alsoKana": "きけん", "alsoGloss": "danger"},
    ],
  },
  {
    id: "unit65", level: "N4", title: "Train tickets",
    tip: "Memorise the particles with the verbs. 電車に乗る but 電車を降りる. A separate 特急券 can cover the express surcharge.",
    cards: [
      {"character": "特", "word": "特急", "reading": "とっきゅう", "gloss": "limited express", "example": "乗車券をかって、特急に乗ります。", "exampleReading": "じょうしゃけんをかって、とっきゅうにのります。", "translation": "I buy a ticket and board the limited express.", "id": "kanjicma", "meaning": "special", "on": "トク", "kun": "", "strokes": 10, "also": "特別", "alsoKana": "とくべつ", "alsoGloss": "special"},
      {"character": "券", "word": "乗車券", "reading": "じょうしゃけん", "gloss": "fare ticket", "example": "乗車券をかって、特急に乗ります。", "exampleReading": "じょうしゃけんをかって、とっきゅうにのります。", "translation": "I buy a ticket and board the limited express.", "id": "kanjicmb", "meaning": "ticket", "on": "ケン", "kun": "", "strokes": 8, "also": "入場券", "alsoKana": "にゅうじょうけん", "alsoGloss": "entry ticket"},
      {"character": "乗", "word": "乗ります", "reading": "のります", "gloss": "board", "example": "乗車券をかって、特急に乗ります。", "exampleReading": "じょうしゃけんをかって、とっきゅうにのります。", "translation": "I buy a ticket and board the limited express.", "id": "kanjicmc", "meaning": "ride", "on": "ジョウ", "kun": "のる", "strokes": 9, "also": "乗り物", "alsoKana": "のりもの", "alsoGloss": "vehicle"},
      {"character": "降", "word": "降ります", "reading": "おります", "gloss": "get off", "example": "つぎのえきで降ります。", "exampleReading": "つぎのえきでおります。", "translation": "I get off at the next station.", "id": "kanjicmd", "meaning": "descend", "on": "コウ", "kun": "おりる", "strokes": 10, "also": "降る", "alsoKana": "ふる", "alsoGloss": "to fall (rain)"},
    ],
  },
  {
    id: "unit66", level: "N4", title: "Making contact",
    tip: "Add 先 to 連絡 to ask where to reach someone. Practise giving a phone number in short groups with の.",
    cards: [
      {"character": "連", "word": "連絡", "reading": "れんらく", "gloss": "contact", "example": "連絡先のでんわ番号をおしえてください。", "exampleReading": "れんらくさきのでんわばんごうをおしえてください。", "translation": "Please tell me your phone number.", "id": "kanjicna", "meaning": "connect", "on": "レン", "kun": "つれる", "strokes": 10, "also": "連れる", "alsoKana": "つれる", "alsoGloss": "to take along"},
      {"character": "絡", "word": "連絡先", "reading": "れんらくさき", "gloss": "contact details", "example": "連絡先のでんわ番号をおしえてください。", "exampleReading": "れんらくさきのでんわばんごうをおしえてください。", "translation": "Please tell me your phone number.", "id": "kanjicnb", "meaning": "entwine", "on": "ラク", "kun": "からむ", "strokes": 12, "also": "連絡", "alsoKana": "れんらく", "alsoGloss": "contact"},
      {"character": "番", "word": "一番", "reading": "いちばん", "gloss": "number one", "example": "でんわで連絡するのが一番です。", "exampleReading": "でんわでれんらくするのがいちばんです。", "translation": "Calling is the best way to get in touch.", "id": "kanjicnc", "meaning": "turn / number", "on": "バン", "kun": "", "strokes": 12, "also": "交番", "alsoKana": "こうばん", "alsoGloss": "police box"},
      {"character": "号", "word": "番号", "reading": "ばんごう", "gloss": "number", "example": "連絡先のでんわ番号をおしえてください。", "exampleReading": "れんらくさきのでんわばんごうをおしえてください。", "translation": "Please tell me your phone number.", "id": "kanjicnd", "meaning": "number / sign", "on": "ゴウ", "kun": "", "strokes": 5, "also": "信号", "alsoKana": "しんごう", "alsoGloss": "traffic light"},
    ],
  },
  {
    id: "unit67", level: "N4", title: "A short message",
    tip: "See the road in 返 like a message coming back. A reply is へんじ, with a voiced じ.",
    cards: [
      {"character": "信", "word": "返信", "reading": "へんしん", "gloss": "written reply", "example": "メールに返信します。返事をまちます。", "exampleReading": "メールにへんしんします。へんじをまちます。", "translation": "I reply to an email and wait for an answer.", "id": "kanjicoa", "meaning": "trust / message", "on": "シン", "kun": "", "strokes": 9, "also": "信号", "alsoKana": "しんごう", "alsoGloss": "traffic light"},
      {"character": "返", "word": "返事", "reading": "へんじ", "gloss": "reply", "example": "メールに返信します。返事をまちます。", "exampleReading": "メールにへんしんします。へんじをまちます。", "translation": "I reply to an email and wait for an answer.", "id": "kanjicob", "meaning": "return", "on": "ヘン", "kun": "かえす", "strokes": 7, "also": "返す", "alsoKana": "かえす", "alsoGloss": "to give back"},
      {"character": "伝", "word": "伝えます", "reading": "つたえます", "gloss": "convey", "example": "郵便できもちを伝えます。", "exampleReading": "ゆうびんできもちをつたえます。", "translation": "I convey my feelings by post.", "id": "kanjicoc", "meaning": "convey", "on": "デン", "kun": "つたえる", "strokes": 6, "also": "伝言", "alsoKana": "でんごん", "alsoGloss": "message"},
      {"character": "郵", "word": "郵便", "reading": "ゆうびん", "gloss": "mail", "example": "郵便できもちを伝えます。", "exampleReading": "ゆうびんできもちをつたえます。", "translation": "I convey my feelings by post.", "id": "kanjicod", "meaning": "post", "on": "ユウ", "kun": "", "strokes": 11, "also": "郵便局", "alsoKana": "ゆうびんきょく", "alsoGloss": "post office"},
    ],
  },
  {
    id: "unit68", level: "N4", title: "Cooking together",
    tip: "Spread the grains around the centre of 米. Contrast 米 in the bag with ご飯 in your bowl.",
    cards: [
      {"character": "米", "word": "米", "reading": "こめ", "gloss": "uncooked rice", "example": "米をあらいます。野菜をきります。", "exampleReading": "こめをあらいます。やさいをきります。", "translation": "I wash the rice and cut the vegetables.", "id": "kanjicpa", "meaning": "rice", "on": "ベイ", "kun": "こめ", "strokes": 6, "also": "米国", "alsoKana": "べいこく", "alsoGloss": "United States"},
      {"character": "菜", "word": "野菜", "reading": "やさい", "gloss": "vegetables", "example": "米をあらいます。野菜をきります。", "exampleReading": "こめをあらいます。やさいをきります。", "translation": "I wash the rice and cut the vegetables.", "id": "kanjicpb", "meaning": "vegetable", "on": "サイ", "kun": "な", "strokes": 11, "also": "菜の花", "alsoKana": "なのはな", "alsoGloss": "rapeseed flower"},
      {"character": "油", "word": "油", "reading": "あぶら", "gloss": "oil", "example": "油と塩をすこしいれます。", "exampleReading": "あぶらとしおをすこしいれます。", "translation": "I add a little oil and salt.", "id": "kanjicpc", "meaning": "oil", "on": "ユ", "kun": "あぶら", "strokes": 8, "also": "石油", "alsoKana": "せきゆ", "alsoGloss": "petroleum"},
      {"character": "塩", "word": "塩", "reading": "しお", "gloss": "salt", "example": "油と塩をすこしいれます。", "exampleReading": "あぶらとしおをすこしいれます。", "translation": "I add a little oil and salt.", "id": "kanjicpd", "meaning": "salt", "on": "エン", "kun": "しお", "strokes": 13, "also": "食塩", "alsoKana": "しょくえん", "alsoGloss": "table salt"},
    ],
  },
  {
    id: "unit69", level: "N4", title: "Housework",
    tip: "火 in 炊 suggests heat. Use 炊く for cooking rice and 焼く やく for grilling.",
    cards: [
      {"character": "掃", "word": "掃除", "reading": "そうじ", "gloss": "cleaning", "example": "掃除をして、ほこりを取り除きます。", "exampleReading": "そうじをして、ほこりをとりのぞきます。", "translation": "I clean and remove dust.", "id": "kanjicqa", "meaning": "sweep", "on": "ソウ", "kun": "はく", "strokes": 11, "also": "掃く", "alsoKana": "はく", "alsoGloss": "to sweep"},
      {"character": "除", "word": "取り除きます", "reading": "とりのぞきます", "gloss": "remove", "example": "掃除をして、ほこりを取り除きます。", "exampleReading": "そうじをして、ほこりをとりのぞきます。", "translation": "I clean and remove dust.", "id": "kanjicqb", "meaning": "remove", "on": "ジョ", "kun": "のぞく", "strokes": 10, "also": "掃除", "alsoKana": "そうじ", "alsoGloss": "cleaning"},
      {"character": "炊", "word": "炊きます", "reading": "たきます", "gloss": "cook rice", "example": "ごはんを炊きます。洗濯もします。", "exampleReading": "ごはんをたきます。せんたくもします。", "translation": "I cook rice and do laundry too.", "id": "kanjicqc", "meaning": "cook rice", "on": "スイ", "kun": "たく", "strokes": 8, "also": "炊飯器", "alsoKana": "すいはんき", "alsoGloss": "rice cooker"},
      {"character": "濯", "word": "洗濯", "reading": "せんたく", "gloss": "laundry", "example": "ごはんを炊きます。洗濯もします。", "exampleReading": "ごはんをたきます。せんたくもします。", "translation": "I cook rice and do laundry too.", "id": "kanjicqd", "meaning": "wash", "on": "タク", "kun": "", "strokes": 17, "also": "洗濯機", "alsoKana": "せんたくき", "alsoGloss": "washer"},
    ],
  },
  {
    id: "unit70", level: "N4", title: "Getting ready",
    tip: "The heart 心 sits underneath 忘. At a station look for 忘れ物, lost property.",
    cards: [
      {"character": "準", "word": "準備", "reading": "じゅんび", "gloss": "preparation", "example": "りょこうの準備をします。ホテルの設備をみます。", "exampleReading": "りょこうのじゅんびをします。ホテルのせつびをみます。", "translation": "I prepare for a trip and check the hotel facilities.", "id": "kanjicra", "meaning": "standard", "on": "ジュン", "kun": "", "strokes": 13, "also": "準急", "alsoKana": "じゅんきゅう", "alsoGloss": "semi-express"},
      {"character": "備", "word": "設備", "reading": "せつび", "gloss": "facilities", "example": "りょこうの準備をします。ホテルの設備をみます。", "exampleReading": "りょこうのじゅんびをします。ホテルのせつびをみます。", "translation": "I prepare for a trip and check the hotel facilities.", "id": "kanjicrb", "meaning": "prepare", "on": "ビ", "kun": "そなえる", "strokes": 12, "also": "備える", "alsoKana": "そなえる", "alsoGloss": "to prepare"},
      {"character": "忘", "word": "忘れ物", "reading": "わすれもの", "gloss": "forgotten item", "example": "荷物と忘れ物をたしかめます。", "exampleReading": "にもつとわすれものをたしかめます。", "translation": "I check my luggage for anything left behind.", "id": "kanjicrc", "meaning": "forget", "on": "ボウ", "kun": "わすれる", "strokes": 7, "also": "忘れる", "alsoKana": "わすれる", "alsoGloss": "to forget"},
      {"character": "荷", "word": "荷物", "reading": "にもつ", "gloss": "luggage", "example": "荷物と忘れ物をたしかめます。", "exampleReading": "にもつとわすれものをたしかめます。", "translation": "I check my luggage for anything left behind.", "id": "kanjicrd", "meaning": "load", "on": "カ", "kun": "に", "strokes": 10, "also": "手荷物", "alsoKana": "てにもつ", "alsoGloss": "baggage"},
    ],
  },
  {
    id: "unit71", level: "N4", title: "Museum rules",
    tip: "Look for the gate 門 in 関. Imagine checking who is connected to the building at the entrance.",
    cards: [
      {"character": "禁", "word": "禁止", "reading": "きんし", "gloss": "prohibition", "example": "ここはさつえい禁止です。そとでしゃしんを撮ります。", "exampleReading": "ここはさつえいきんしです。そとでしゃしんをとります。", "translation": "Photography is prohibited here. I take pictures outside.", "id": "kanjicsa", "meaning": "prohibit", "on": "キン", "kun": "", "strokes": 13, "also": "禁煙", "alsoKana": "きんえん", "alsoGloss": "no smoking"},
      {"character": "玄", "word": "玄関", "reading": "げんかん", "gloss": "entryway", "example": "玄関にちずがあります。てんじと関係のあるちずです。", "exampleReading": "げんかんにちずがあります。てんじとかんけいのあるちずです。", "translation": "There is a map in the entryway. It relates to the exhibition.", "id": "kanjicsb", "meaning": "mysterious", "on": "ゲン", "kun": "", "strokes": 5, "also": "玄米", "alsoKana": "げんまい", "alsoGloss": "brown rice"},
      {"character": "関", "word": "関係", "reading": "かんけい", "gloss": "connection", "example": "玄関にちずがあります。てんじと関係のあるちずです。", "exampleReading": "げんかんにちずがあります。てんじとかんけいのあるちずです。", "translation": "There is a map in the entryway. It relates to the exhibition.", "id": "kanjicsc", "meaning": "connection", "on": "カン", "kun": "かかわる", "strokes": 14, "also": "関西", "alsoKana": "かんさい", "alsoGloss": "Kansai"},
      {"character": "撮", "word": "撮ります", "reading": "とります", "gloss": "take a photo", "example": "ここはさつえい禁止です。そとでしゃしんを撮ります。", "exampleReading": "ここはさつえいきんしです。そとでしゃしんをとります。", "translation": "Photography is prohibited here. I take pictures outside.", "id": "kanjicsd", "meaning": "photograph", "on": "サツ", "kun": "とる", "strokes": 15, "also": "撮影", "alsoKana": "さつえい", "alsoGloss": "photography"},
    ],
  },
  {
    id: "unit72", level: "N4", title: "Making arrangements",
    tip: "The thread 糸 on the left of 約 can tie two people to a promise. A booking is 予約.",
    cards: [
      {"character": "予", "word": "予約", "reading": "よやく", "gloss": "reservation", "example": "予約の変更をします。", "exampleReading": "よやくのへんこうをします。", "translation": "I change my reservation.", "id": "kanjicta", "meaning": "advance", "on": "ヨ", "kun": "", "strokes": 4, "also": "予定", "alsoKana": "よてい", "alsoGloss": "plan"},
      {"character": "約", "word": "約束", "reading": "やくそく", "gloss": "promise", "example": "あうひを決めます。約束ですよ。", "exampleReading": "あうひをきめます。やくそくですよ。", "translation": "We decide when to meet. It's a promise.", "id": "kanjictb", "meaning": "promise", "on": "ヤク", "kun": "", "strokes": 9, "also": "約", "alsoKana": "やく", "alsoGloss": "approximately"},
      {"character": "変", "word": "変更", "reading": "へんこう", "gloss": "change", "example": "予約の変更をします。", "exampleReading": "よやくのへんこうをします。", "translation": "I change my reservation.", "id": "kanjictc", "meaning": "change", "on": "ヘン", "kun": "かわる", "strokes": 9, "also": "変わる", "alsoKana": "かわる", "alsoGloss": "to change"},
      {"character": "決", "word": "決めます", "reading": "きめます", "gloss": "decide", "example": "あうひを決めます。約束ですよ。", "exampleReading": "あうひをきめます。やくそくですよ。", "translation": "We decide when to meet. It's a promise.", "id": "kanjictd", "meaning": "decide", "on": "ケツ", "kun": "きめる", "strokes": 7, "also": "決まる", "alsoKana": "きまる", "alsoGloss": "to be decided"},
    ],
  },
  {
    id: "unit73", level: "N4", title: "Finding a place",
    tip: "The hand in 探 reaches out to search. Compare 遠い and 近い, both with a road on the outside.",
    cards: [
      {"character": "探", "word": "探します", "reading": "さがします", "gloss": "search", "example": "村でやどを探します。", "exampleReading": "むらでやどをさがします。", "translation": "I look for lodging in the village.", "id": "kanjicua", "meaning": "search", "on": "タン", "kun": "さがす", "strokes": 11, "also": "探す", "alsoKana": "さがす", "alsoGloss": "to look for"},
      {"character": "遠", "word": "遠い", "reading": "とおい", "gloss": "far", "example": "港は遠いですか。", "exampleReading": "みなとはとおいですか。", "translation": "Is the port far away?", "id": "kanjicub", "meaning": "far", "on": "エン", "kun": "とおい", "strokes": 13, "also": "遠足", "alsoKana": "えんそく", "alsoGloss": "field trip"},
      {"character": "港", "word": "港", "reading": "みなと", "gloss": "port", "example": "港は遠いですか。", "exampleReading": "みなとはとおいですか。", "translation": "Is the port far away?", "id": "kanjicuc", "meaning": "port", "on": "コウ", "kun": "みなと", "strokes": 12, "also": "空港", "alsoKana": "くうこう", "alsoGloss": "airport"},
      {"character": "村", "word": "村", "reading": "むら", "gloss": "village", "example": "村でやどを探します。", "exampleReading": "むらでやどをさがします。", "translation": "I look for lodging in the village.", "id": "kanjicud", "meaning": "village", "on": "ソン", "kun": "むら", "strokes": 7, "also": "村人", "alsoKana": "むらびと", "alsoGloss": "villager"},
    ],
  },
  {
    id: "unit74", level: "N4", title: "Advice",
    tip: "Keep the pair 得意 and 苦手 in one sentence. The standalone adjective 苦い にがい means bitter.",
    cards: [
      {"character": "好", "word": "好き", "reading": "すき", "gloss": "like", "example": "うたが好きですが、ダンスは苦手です。", "exampleReading": "うたがすきですが、ダンスはにがてです。", "translation": "I like singing but struggle with dancing.", "id": "kanjicva", "meaning": "like", "on": "コウ", "kun": "すき", "strokes": 6, "also": "大好き", "alsoKana": "だいすき", "alsoGloss": "love"},
      {"character": "苦", "word": "苦手", "reading": "にがて", "gloss": "weak at", "example": "うたが好きですが、ダンスは苦手です。", "exampleReading": "うたがすきですが、ダンスはにがてです。", "translation": "I like singing but struggle with dancing.", "id": "kanjicvb", "meaning": "bitter", "on": "ク", "kun": "にがい", "strokes": 8, "also": "苦い", "alsoKana": "にがい", "alsoGloss": "bitter"},
      {"character": "得", "word": "得意", "reading": "とくい", "gloss": "good at", "example": "かんじは難しいですが、よみは得意です。", "exampleReading": "かんじはむずかしいですが、よみはとくいです。", "translation": "Kanji are difficult but I am good at readings.", "id": "kanjicvc", "meaning": "gain", "on": "トク", "kun": "える", "strokes": 11, "also": "得る", "alsoKana": "える", "alsoGloss": "to obtain"},
      {"character": "難", "word": "難しい", "reading": "むずかしい", "gloss": "difficult", "example": "かんじは難しいですが、よみは得意です。", "exampleReading": "かんじはむずかしいですが、よみはとくいです。", "translation": "Kanji are difficult but I am good at readings.", "id": "kanjicvd", "meaning": "difficult", "on": "ナン", "kun": "むずかしい", "strokes": 18, "also": "困難", "alsoKana": "こんなん", "alsoGloss": "difficulty"},
    ],
  },
  {
    id: "unit75", level: "N4", title: "Daily decisions",
    tip: "Compare 必ず with 必要. Practise saying 無理をしないで when a friend is taking on too much.",
    cards: [
      {"character": "必", "word": "必ず", "reading": "かならず", "gloss": "without fail", "example": "パスポートが必要です。必ずもってきてください。", "exampleReading": "パスポートがひつようです。かならずもってきてください。", "translation": "A passport is necessary. Be sure to bring it.", "id": "kanjicwa", "meaning": "certainly", "on": "ヒツ", "kun": "かならず", "strokes": 5, "also": "必死", "alsoKana": "ひっし", "alsoGloss": "desperate"},
      {"character": "要", "word": "必要", "reading": "ひつよう", "gloss": "necessary", "example": "パスポートが必要です。必ずもってきてください。", "exampleReading": "パスポートがひつようです。かならずもってきてください。", "translation": "A passport is necessary. Be sure to bring it.", "id": "kanjicwb", "meaning": "need", "on": "ヨウ", "kun": "いる", "strokes": 9, "also": "要る", "alsoKana": "いる", "alsoGloss": "to need"},
      {"character": "全", "word": "安全", "reading": "あんぜん", "gloss": "safety", "example": "安全のためです。無理をしないでください。", "exampleReading": "あんぜんのためです。むりをしないでください。", "translation": "It's for your safety. Please do not overdo it.", "id": "kanjicwc", "meaning": "whole", "on": "ゼン", "kun": "すべて", "strokes": 6, "also": "全部", "alsoKana": "ぜんぶ", "alsoGloss": "all"},
      {"character": "無", "word": "無理", "reading": "むり", "gloss": "unreasonable", "example": "安全のためです。無理をしないでください。", "exampleReading": "あんぜんのためです。むりをしないでください。", "translation": "It's for your safety. Please do not overdo it.", "id": "kanjicwd", "meaning": "nothing", "on": "ム", "kun": "ない", "strokes": 12, "also": "無料", "alsoKana": "むりょう", "alsoGloss": "free of charge"},
    ],
  },
]
