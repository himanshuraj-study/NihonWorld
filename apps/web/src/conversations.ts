export type Line = { ja: string; reading: string; meaning: string }
type Reply = Line & { next: string | null; tip: string }
type Turn = Line & { replies: Reply[] }
export type Scene = {
  id: string; icon: string; title: string; partner: string
  required?: number
  turns: Record<string, Turn>
}

function say(ja: string, reading: string, meaning: string, ...replies: Reply[]): Turn {
  return { ja, reading, meaning, replies }
}

function reply(next: string | null, ja: string, reading: string, meaning: string, tip: string): Reply {
  return { next, ja, reading, meaning, tip }
}

export const conversations: Scene[] = [
  {
    id: 'restaurant', icon: '🍜', title: 'Order food', partner: 'Server',
    turns: {
      start: say('ご注文はお決まりですか？', 'Go-chūmon wa okimari desu ka?', 'Are you ready to order?',
        reply('ramen', 'ラーメンをお願いします。', 'Rāmen o onegai shimasu.', 'Ramen, please.', 'Put the dish before をお願いします for a polite order.'),
        reply(null, 'お会計をお願いします。', 'O-kaikei o onegai shimasu.', 'The bill, please.', 'お会計 is the bill. Order a dish first.'),
        reply('curry', 'カレーをください。', 'Karē o kudasai.', 'Curry, please.', 'をください is a simple way to ask for an item.')),
      ramen: say('ラーメンですね。卵をつけますか？', 'Rāmen desu ne. Tamago o tsukemasu ka?', 'Ramen, right? Would you like an egg?',
        reply(null, '二人です。', 'Futari desu.', 'There are two of us.', '二人 counts people. Say whether you want an egg.'),
        reply('drink', 'はい、お願いします。', 'Hai, onegai shimasu.', 'Yes, please.', 'はい accepts the offer politely here.'),
        reply('drink', '卵はなしでお願いします。', 'Tamago wa nashi de onegai shimasu.', 'No egg, please.', 'なしで means “without”.')),
      curry: say('カレーの辛さはどうしますか？', 'Karē no karasa wa dō shimasu ka?', 'How spicy would you like the curry?',
        reply('drink', '甘口でお願いします。', 'Amakuchi de onegai shimasu.', 'Mild, please.', '甘口 describes a mild or sweet flavour.'),
        reply('drink', '辛口でお願いします。', 'Karakuchi de onegai shimasu.', 'Spicy, please.', '辛口 means spicy when talking about curry.'),
        reply(null, '明日です。', 'Ashita desu.', 'Tomorrow.', 'The server is asking about 辛さ, the level of spice.')),
      drink: say('お飲み物は何になさいますか？', 'O-nomimono wa nani ni nasaimasu ka?', 'What would you like to drink?',
        reply('water', 'お水をください。', 'O-mizu o kudasai.', 'Water, please.', 'お水 is a polite way to say water.'),
        reply(null, '駅はどこですか？', 'Eki wa doko desu ka?', 'Where is the station?', '飲み物 means a drink. Pick one for your meal.'),
        reply('tea', 'お茶をお願いします。', 'O-cha o onegai shimasu.', 'Tea, please.', 'お茶 usually refers to tea.')),
      water: say('お水ですね。すぐにお持ちします。', 'O-mizu desu ne. Sugu ni o-mochi shimasu.', 'Water, right. I’ll bring it right away.'),
      tea: say('お茶ですね。少々お待ちください。', 'O-cha desu ne. Shōshō o-machi kudasai.', 'Tea, right. Please wait a moment.'),
    },
  },
  {
    id: 'shop', icon: '🛍️', title: 'Go shopping', partner: 'Shop assistant',
    turns: {
      start: say('何をお探しですか？', 'Nani o o-sagashi desu ka?', 'What are you looking for?',
        reply(null, '三時です。', 'Sanji desu.', 'It’s three o’clock.', '何を asks what you want to find. Name an item.'),
        reply('shirt', 'シャツを探しています。', 'Shatsu o sagashite imasu.', 'I’m looking for a shirt.', '探しています means “I’m looking for”.'),
        reply('bag', 'かばんが欲しいです。', 'Kaban ga hoshii desu.', 'I’d like a bag.', 'Use が欲しいです to say what you want.')),
      shirt: say('シャツはどのサイズがいいですか？', 'Shatsu wa dono saizu ga ii desu ka?', 'What size shirt would you like?',
        reply('pay', 'Ｍサイズでお願いします。', 'Emu saizu de onegai shimasu.', 'Medium, please.', 'Ｍ is read as エム.'),
        reply(null, '赤がいいです。', 'Aka ga ii desu.', 'I’d like red.', '赤 is a colour. The assistant asked for a size.'),
        reply('pay', 'Ｌサイズがいいです。', 'Eru saizu ga ii desu.', 'I’d like a large.', 'がいいです expresses your preference.')),
      bag: say('かばんは何色がいいですか？', 'Kaban wa nani iro ga ii desu ka?', 'What colour bag would you like?',
        reply('pay', '黒がいいです。', 'Kuro ga ii desu.', 'I’d like black.', '黒 is the noun for black.'),
        reply('pay', '青をお願いします。', 'Ao o onegai shimasu.', 'Blue, please.', '青 means blue.'),
        reply(null, '一つください。', 'Hitotsu kudasai.', 'One, please.', '一つ gives a quantity. 何色 asks which colour.')),
      pay: say('二千円です。お支払いはどうしますか？', 'Nisen en desu. O-shiharai wa dō shimasu ka?', 'That’s 2,000 yen. How would you like to pay?',
        reply(null, 'いくらですか？', 'Ikura desu ka?', 'How much is it?', 'The price was 二千円. Choose a payment method.'),
        reply('cash', '現金で払います。', 'Genkin de haraimasu.', 'I’ll pay in cash.', 'で marks the payment method.'),
        reply('card', 'カードでお願いします。', 'Kādo de onegai shimasu.', 'By card, please.', 'カードで is enough to specify a card payment.')),
      cash: say('二千円ちょうどですね。ありがとうございます。', 'Nisen en chōdo desu ne. Arigatō gozaimasu.', 'Exactly 2,000 yen. Thank you.'),
      card: say('こちらにカードを入れてください。', 'Kochira ni kādo o irete kudasai.', 'Please insert your card here.'),
    },
  },
  {
    id: 'introductions', icon: '👋', title: 'Introduce yourself', partner: 'Aoi',
    turns: {
      start: say('はじめまして。あおいです。お名前は？', 'Hajimemashite. Aoi desu. O-namae wa?', 'Nice to meet you. I’m Aoi. What’s your name?',
        reply('ren', 'はじめまして。レンです。', 'Hajimemashite. Ren desu.', 'Nice to meet you. I’m Ren.', 'A name plus です is a simple introduction.'),
        reply('mina', 'ミナといいます。', 'Mina to iimasu.', 'My name is Mina.', 'といいます introduces your name politely.'),
        reply(null, 'おやすみなさい。', 'Oyasuminasai.', 'Good night.', 'Aoi asked for your name. Choose a practice identity.')),
      ren: say('レンさん、どこから来ましたか？', 'Ren-san, doko kara kimashita ka?', 'Ren, where are you from?',
        reply(null, '音楽が好きです。', 'Ongaku ga suki desu.', 'I like music.', 'どこ asks about a place. Save your interests for later.'),
        reply('hobby', 'インドから来ました。', 'Indo kara kimashita.', 'I’m from India.', 'から marks where you came from.'),
        reply('hobby', 'タイから来ました。', 'Tai kara kimashita.', 'I’m from Thailand.', 'Place + から来ました explains your origin.')),
      mina: say('ミナさん、学生ですか？', 'Mina-san, gakusei desu ka?', 'Mina, are you a student?',
        reply('hobby', 'はい、大学生です。', 'Hai, daigakusei desu.', 'Yes, I’m a university student.', '大学生 is a university student.'),
        reply(null, '東京です。', 'Tōkyō desu.', 'Tokyo.', 'Aoi asked about your occupation. Answer yes or no.'),
        reply('hobby', 'いいえ、会社員です。', 'Iie, kaishain desu.', 'No, I’m a company employee.', 'いいえ means no. Follow it with what you do.')),
      hobby: say('趣味は何ですか？', 'Shumi wa nan desu ka?', 'What’s your hobby?',
        reply('music', '音楽を聴くことです。', 'Ongaku o kiku koto desu.', 'Listening to music.', 'こと turns the activity into a noun.'),
        reply(null, '月曜日です。', 'Getsuyōbi desu.', 'Monday.', '趣味 means hobby. Pick an activity.'),
        reply('books', '読書です。', 'Dokusho desu.', 'Reading.', '読書 is a noun, so you can add です directly.')),
      music: say('私も音楽が好きです。よろしくお願いします！', 'Watashi mo ongaku ga suki desu. Yoroshiku onegai shimasu!', 'I like music too. It’s great to meet you!'),
      books: say('私も本が好きです。よろしくお願いします！', 'Watashi mo hon ga suki desu. Yoroshiku onegai shimasu!', 'I like books too. It’s great to meet you!'),
    },
  },
  {
    id: 'station', icon: '🚆', title: 'Buy a train ticket', partner: 'Ticket clerk', required: 1,
    turns: {
      start: say('どちらまでですか？', 'Dochira made desu ka?', 'Where are you going?',
        reply('kyoto', '京都までお願いします。', 'Kyōto made onegai shimasu.', 'To Kyoto, please.', 'まで marks your destination.'),
        reply(null, '一人です。', 'Hitori desu.', 'Just me.', 'The clerk is asking where you are going. Name a city.'),
        reply('osaka', '大阪までお願いします。', 'Ōsaka made onegai shimasu.', 'To Osaka, please.', 'Place + まで means “as far as” that place.')),
      kyoto: say('京都までですね。何枚ですか？', 'Kyōto made desu ne. Nanmai desu ka?', 'To Kyoto, right. How many tickets?',
        reply('seat', '一枚ください。', 'Ichimai kudasai.', 'One ticket, please.', '枚 counts flat things like tickets.'),
        reply('seat', '二枚お願いします。', 'Nimai onegai shimasu.', 'Two tickets, please.', '二枚 means two flat items.'),
        reply(null, '二時です。', 'Niji desu.', 'It’s two o’clock.', '何枚 asks for a number of tickets, not a time.')),
      osaka: say('大阪までですね。片道ですか？', 'Ōsaka made desu ne. Katamichi desu ka?', 'To Osaka, right. One way?',
        reply(null, '大阪からです。', 'Ōsaka kara desu.', 'From Osaka.', 'から gives a starting point. Choose a one-way or return ticket.'),
        reply('seat', 'はい、片道です。', 'Hai, katamichi desu.', 'Yes, one way.', '片道 means one way.'),
        reply('seat', 'いいえ、往復です。', 'Iie, ōfuku desu.', 'No, round trip.', '往復 includes the journey back.')),
      seat: say('指定席と自由席、どちらがいいですか？', 'Shiteiseki to jiyūseki, dochira ga ii desu ka?', 'Reserved or unreserved seating?',
        reply('reserved', '指定席でお願いします。', 'Shiteiseki de onegai shimasu.', 'Reserved, please.', '指定席 is an assigned seat.'),
        reply(null, '駅はどこですか？', 'Eki wa doko desu ka?', 'Where is the station?', 'Choose the kind of seat you want.'),
        reply('open', '自由席でお願いします。', 'Jiyūseki de onegai shimasu.', 'Unreserved, please.', '自由席 lets you choose an available seat.')),
      reserved: say('座席番号はこちらです。', 'Zaseki bangō wa kochira desu.', 'Here is your seat number.'),
      open: say('自由席は一号車です。', 'Jiyūseki wa ichigōsha desu.', 'Unreserved seating is in car one.'),
    },
  },
  {
    id: 'hotel', icon: '🏨', title: 'Check in at a hotel', partner: 'Receptionist', required: 3,
    turns: {
      start: say('ご予約はありますか？', 'Go-yoyaku wa arimasu ka?', 'Do you have a reservation?',
        reply(null, '朝七時です。', 'Asa shichiji desu.', 'Seven in the morning.', '予約 means a reservation. Say whether you have one.'),
        reply('name', 'はい、予約しています。', 'Hai, yoyaku shite imasu.', 'Yes, I have a reservation.', '予約しています means you have already booked.'),
        reply('stay', 'いいえ、空いている部屋はありますか？', 'Iie, aite iru heya wa arimasu ka?', 'No, do you have a room available?', '空いている describes an available room.')),
      name: say('お名前をお願いします。', 'O-namae o onegai shimasu.', 'Your name, please.',
        reply('meal', 'タナカです。', 'Tanaka desu.', 'I’m Tanaka.', 'Use the name on the reservation.'),
        reply(null, '二泊です。', 'Nihaku desu.', 'Two nights.', 'The receptionist needs the name on the booking.'),
        reply('meal', 'スズキと申します。', 'Suzuki to mōshimasu.', 'My name is Suzuki.', 'と申します is a formal introduction.')),
      stay: say('はい。何泊ですか？', 'Hai. Nanpaku desu ka?', 'Yes. How many nights?',
        reply('meal', '一泊です。', 'Ippaku desu.', 'One night.', '一泊 is pronounced ippaku.'),
        reply('meal', '二泊です。', 'Nihaku desu.', 'Two nights.', '二泊 is pronounced nihaku.'),
        reply(null, '二人です。', 'Futari desu.', 'Two people.', '泊 counts nights. 人 counts people.')),
      meal: say('朝食をつけますか？', 'Chōshoku o tsukemasu ka?', 'Would you like to add breakfast?',
        reply(null, '何階ですか？', 'Nankai desu ka?', 'Which floor is it?', 'Decide whether to include breakfast first.'),
        reply('yes', 'はい、お願いします。', 'Hai, onegai shimasu.', 'Yes, please.', 'はい accepts the offer.'),
        reply('no', '朝食なしでお願いします。', 'Chōshoku nashi de onegai shimasu.', 'Without breakfast, please.', 'なしで means “without”.')),
      yes: say('朝食は七時からです。こちらが鍵です。', 'Chōshoku wa shichiji kara desu. Kochira ga kagi desu.', 'Breakfast starts at seven. Here is your key.'),
      no: say('かしこまりました。こちらが鍵です。', 'Kashikomarimashita. Kochira ga kagi desu.', 'Certainly. Here is your key.'),
    },
  },
]
