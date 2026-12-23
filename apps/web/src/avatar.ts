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

function shade(color: number, factor: number) {
  const channel = (shift: number) => Math.round(((color >> shift) & 255) * factor)
  return (channel(16) << 16) | (channel(8) << 8) | channel(0)
}

export type PreviewMotion = 'Idle' | 'Walk' | 'Pause'

export function previewPose(motion: PreviewMotion, elapsed: number) {
  return {
    stride: motion === 'Walk' ? 1 + Math.floor(elapsed / 50) % 16 : 0,
    blink: motion !== 'Pause' && elapsed % 3650 >= 3500,
    inhale: motion === 'Idle' && elapsed % 3000 >= 1700,
  }
}

export function paintPerson(box: (x: number, y: number, w: number, h: number, color: number) => void,
  direction: Direction, stride: number, look: Look, sensei = false, blink = false, inhale = false) {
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
  const lift = (walking ? Math.abs(reach) < 2 : inhale) ? -1 : 0
  const arm = walking ? Math.round(swing * reach * .75) : 0
  const coatShadow = shade(colors.p, .57)
  const coatMidtone = shade(colors.p, .8)
  const facingAway = direction === 'up'
  const paintArm = (side: number, far: boolean) => {
    const shoulder = sideways ? 5 : side < 0 ? 1 : 10
    const wrist = shoulder - (sideways ? side * arm : 0)
    const cuffY = 16 + lift - (walking && side * arm > 1 ? 1 : 0)
    for (let y = 12 + lift; y <= cuffY; y++) {
      const x = shoulder + Math.round((wrist - shoulder) * (y - 12 - lift) / (cuffY - 12 - lift))
      box(x, y, 4, 1, colors.k)
      box(x + 1, y, 2, 1, far || y === cuffY ? coatShadow : colors.p)
    }
    box(wrist + 1, cuffY + 1, 2, 1, far ? 0xc88877 : colors.s)
  }

  if (!sensei && look.style === 'Bun') {
    box(4, lift - 3, 6, 4, colors.k)
    box(5, lift - 2, 4, 3, colors.b)
    box(4, lift, 6, 1, colors.p)
  }
  if (!sensei && look.style === 'Bob') {
    box(0, 6 + lift, sideways ? 5 : 14, 7, colors.k)
    box(1, 6 + lift, sideways ? 3 : 12, 6, colors.b)
  }
  if (sideways) paintArm(-1, true)
  for (const sign of [-1, 1]) {
    const offset = walking ? sign * swing * reach : 0
    const raised = walking && sign === -swing && Math.abs(reach) < 3
    const x = sideways ? 5 + offset : 5 + 2 * sign
    const y = 18 + (sideways ? 0 : direction === 'up' ? -offset : offset) - (raised ? 2 : 0)
    const hip = sideways ? 5 + sign : x
    const knee = sideways ? Math.round((hip + x) / 2) + (raised ? 1 : 0) : x
    const far = sideways ? sign === -1 : y < 18
    const bootTop = Math.max(15, y - 1)
    for (let row = 14 + lift; row < bootTop; row++) {
      const legX = row < 16 ? hip : knee
      box(legX, row, 4, 1, colors.k)
      box(legX + 1, row, 2, 1, far ? 0x55405c : 0x88708f)
    }
    const bootWidth = sideways ? 5 : 4
    box(x, y - 1, bootWidth, 4, colors.k)
    box(x + 1, y, bootWidth - 2, 2, far ? 0x63506e : 0x987e9c)
    box(x + (sideways ? 2 : 1), y + 1, 2, 1, far ? 0xb28ca0 : colors.w)
  }
  box(2, 11 + lift, 10, 6, colors.k)
  box(3, 11 + lift, 8, 5, colors.p)
  box(3, 14 + lift, 8, 1, coatShadow)
  box(3, 15 + lift, 8, 1, coatMidtone)
  if (facingAway) {
    box(6, 12 + lift, 2, 2, coatMidtone)
  } else {
    box(sideways ? 9 : 6, 12 + lift, 2, 1, colors.w)
    box(sideways ? 8 : 7, 13 + lift, 1, 1, coatShadow)
  }
  if (!sideways) paintArm(-1, false)
  paintArm(1, false)
  const head = sideways ? side : direction === 'up' ? back : front
  head.forEach((line, y) => [...line].forEach((pixel, x) => {
    if (pixel !== ' ') box(x, y + lift, 1, 1, blink && y === 8 && direction !== 'up' && (pixel === 'w' || pixel === 'k' && x > 2 && x < 12) ? colors.s : colors[pixel])
  }))
}
