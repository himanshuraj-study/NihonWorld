export const neighbours = [
  {
    id: 'bakery', name: 'Hana', title: 'The picnic basket', stamp: '🍞',
    x: 3, y: 8, look: { style: 'Bob', color: 'Amber' },
    greeting: 'Help me pack a picnic. Read each order and choose what goes into the basket.',
    tasks: [
      ['パンをください。', 'Bread', 'Milk', 'Tea', 'パン (pan) means bread. をください is a polite way to ask for something.'],
      ['りんごを二つください。', 'Two apples', 'One apple', 'Two oranges', 'りんご means apple. 二つ (ふたつ) counts two items.'],
      ['水もお願いします。', 'Add water', 'Remove the water', 'Add juice', '水 (みず) means water. も adds it to the order.'],
    ],
    thanks: 'The basket is ready! Bread, two apples and water for our picnic.',
  },
  {
    id: 'garden', name: 'Ren', title: 'Garden helpers', stamp: '🌱',
    x: 7, y: 5, look: { style: 'Crop', color: 'Sky' },
    greeting: 'The school garden needs watering. Follow my directions to find the flowers.',
    tasks: [
      ['右に曲がってください。', 'Turn right', 'Turn left', 'Go straight', '右 (みぎ) means right. 曲がってください asks you to turn.'],
      ['木の下を見てください。', 'Look under the tree', 'Look behind the school', 'Look at the sky', '木 (き) is a tree. 下 (した) means below. の connects the two.'],
      ['赤い花に水をあげてください。', 'Water the red flowers', 'Water the white flowers', 'Pick the red flowers', '赤い (あかい) means red. 花に水をあげる means to water flowers.'],
    ],
    thanks: 'Our red flowers have water. Come back to practise your directions again!',
  },
  {
    id: 'festival', name: 'Yui', title: 'Festival invitation', stamp: '🏮',
    x: 13, y: 6, look: { style: 'Bun', color: 'Iris' },
    greeting: 'Help me deliver an invitation. Find the day, meeting time and meeting place.',
    tasks: [
      ['土曜日にお祭りがあります。', 'Saturday', 'Sunday', 'Friday', '土曜日 (どようび) means Saturday. お祭り (おまつり) means festival.'],
      ['午後六時に会いましょう。', '6 pm', '6 am', '7 pm', '午後 (ごご) means pm. 六時 (ろくじ) is six o’clock.'],
      ['学校の前で待っています。', 'In front of school', 'Inside school', 'Behind the station', '学校 (がっこう) means school. 前 (まえ) means front. で marks where someone waits.'],
    ],
    thanks: 'See you in front of the school at 6 pm on Saturday!',
  },
] as const
export type Neighbour = typeof neighbours[number]

export function hasStamp(owner: string | null, id: string) {
  try { return localStorage.getItem(stampKey(owner, id)) === 'done' } catch { return false }
}
export function stampKey(owner: string | null, id: string) {
  return 'nihonworld:sidequest:' + (owner ?? 'guest') + ':' + id
}
