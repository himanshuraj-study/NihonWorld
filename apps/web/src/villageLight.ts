export const lighting = {
  Dawn: { color: 0xff9bb7, alpha: .17, lamps: .4 },
  Day: { color: 0xffedb6, alpha: .08, lamps: 0 },
  Dusk: { color: 0xbd415f, alpha: .14, lamps: .75 },
  Night: { color: 0x10194c, alpha: .48, lamps: 1 },
}

export type Light = keyof typeof lighting

export function villageLight(hour: number): Light {
  if (hour < 5 || hour >= 20) return 'Night'
  if (hour < 8) return 'Dawn'
  return hour < 17 ? 'Day' : 'Dusk'
}
