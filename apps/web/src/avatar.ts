import type { Direction } from './villageMap.ts'

export const hair = { Crop: 0x392645, Bob: 0x763348, Bun: 0x243354 }
export const outfits = { Sakura: 0xff82a6, Jade: 0x58d5b9, Iris: 0xb69aff, Sky: 0x65baf5, Amber: 0xffb743, Plum: 0xc54d91 }
export type Look = { style: keyof typeof hair; color: keyof typeof outfits }
export const defaultLook: Look = { style: 'Crop', color: 'Sakura' }

export function readLook(value?: Partial<Look>): Look {
  return {
    style: value?.style && Object.hasOwn(hair, value.style) ? value.style : defaultLook.style,
    color: value?.color && Object.hasOwn(outfits, value.color) ? value.color : defaultLook.color,
  }
}

const front = [
  '    kkkkkk    ',
  '  kkbbbbbbkk  ',
  ' kbbbhhhbbbbk ',
  ' kbhbbbbbbppk ',
  'kbbbbbbbbppppk',
  'kbbbkbbsbbppbk',
  'kbbssssssbbbk ',
  'kbsskksskkssbk',
  'kbsskwsskwssbk',
  ' ksrssssssrsk ',
  '  ksssmmsssk  ',
  '   kksssskk   ',
]
const side = [
  '    kkkkkk    ',
  '  kkbbbbbbkk  ',
  ' kbbbhhhhbbbk ',
  ' kbbhbbbbbbbk ',
  'kbbbppbbbbbbbk',
  'kbbppppbbbkbk ',
  'kbbbppbbbsssk ',
  'kbbbbbsbsskkk ',
  ' kbbbssbsskwk ',
  ' kbbbbsssrssk ',
  '  kbbbsssssk  ',
  '    kkksskk   ',
]
const back = front.map((row, y) => y < 6 ? row : row.replace(/[^ ]/g, 'b').replace(/^([ ]*)b/, '$1k').replace(/b( *)$/, 'k$1'))

export function paintPerson(box: (x: number, y: number, w: number, h: number, color: number) => void,
  direction: Direction, stride: number, look: Look, sensei = false, blink = false) {
  const colors: Record<string, number> = {
    k: 0x241831, b: sensei ? 0x827588 : hair[look.style], h: sensei ? 0xffead5 : 0x705074,
    s: 0xffc69c, w: 0xfff6d2, m: 0xae5658, r: 0xf38c83, p: sensei ? 0xffcf55 : outfits[look.color],
  }
  const sideways = direction === 'left' || direction === 'right'
  // Signed distance in sprite pixels. The supporting foot offsets the body's travel.
  const walking = stride !== 0
  const distance = Math.abs(stride)
  const phase = (distance + 4) % 16
  const reach = Math.abs(phase - 8) - 4
  const swing = Math.sign(stride) * (phase < 8 ? 1 : -1)
  const lift = walking && Math.abs(reach) < 2 ? -1 : 0
  const arm = walking ? Math.round(swing * reach * .75) : 0
  if (!sensei && look.style === 'Bun') {
    box(4, lift - 3, 6, 4, colors.k)
    box(5, lift - 2, 4, 3, colors.b)
    box(4, lift, 6, 1, colors.p)
  }
  if (!sensei && look.style === 'Bob') {
    box(0, 6 + lift, sideways ? 5 : 14, 7, colors.k)
    box(1, 6 + lift, sideways ? 3 : 12, 6, colors.b)
  }
  for (const sign of [-1, 1]) {
    const offset = walking ? sign * swing * reach : 0
    const raised = walking && sign === -swing && Math.abs(reach) < 3
    const x = sideways ? 5 + offset : 5 + 2 * sign
    const y = 18 + (sideways ? 0 : direction === 'up' ? -offset : offset) - (raised ? 2 : 0)
    box(sideways ? 5 + Math.round(offset / 2) : x, 15, 4, Math.max(3, y - 14), colors.k)
    box(x, y - 1, sideways ? 5 : 4, 4, colors.k)
    box(x + 1, y, 3, 1, raised ? 0xb28ca0 : colors.w)
  }
  box(2, 11 + lift, 10, 7, colors.k)
  box(3, 11 + lift, 8, 6, colors.p)
  box(3, 14 + lift, 8, 2, 0x723456)
  box(6, 12 + lift, 2, 2, colors.w)
  for (const sign of sideways ? [1] : [-1, 1]) {
    const x = sideways ? 5 - arm : 5 + sign * 5
    box(x, 12 + lift, 4, 5, colors.k)
    box(x + 1, 13 + lift, 2, 3, colors.p)
    box(x + 1, 16 + lift - Math.round(sign * arm / 2), 2, 2, colors.s)
  }
  const head = sideways ? side : direction === 'up' ? back : front
  head.forEach((line, y) => [...line].forEach((pixel, x) => {
    if (pixel !== ' ') box(x, y + lift, 1, 1, blink && y === 8 && direction !== 'up' && (pixel === 'w' || pixel === 'k' && x > 2 && x < 12) ? colors.s : colors[pixel])
  }))
}
