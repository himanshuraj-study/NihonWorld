export const phrases = [
  { id: 'morning', target: 'おはようございます', english: 'Good morning', example: 'おはようございます。' },
  { id: 'water', target: 'みずをのみます', english: 'I drink water', example: '水を飲みます。' },
  { id: 'station', target: 'えきはどこですか', english: 'Where is the station?', example: '駅はどこですか？' },
]

export function senseiClip(id: string) {
  return import.meta.env.BASE_URL + 'audio/ja/sensei/' + id + '.wav'
}
