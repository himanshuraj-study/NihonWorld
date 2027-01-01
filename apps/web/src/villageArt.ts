import type Phaser from 'phaser'
import { lighting, type Light } from './villageLight.ts'

type Scene = Phaser.Scene

export function drawShop(scene: Scene, x: number, y: number, cafe: boolean) {
  const art = scene.add.graphics().setPosition(x, y)
  const box = (left: number, top: number, w: number, h: number, color: number) =>
    art.fillStyle(color).fillRect(left, top, w, h)
  const wood = 0x482034
  const cream = 0xffe3a4
  const trim = cafe ? 0xc43a60 : 0x167775
  const edge = cafe ? 0xff8895 : 0x61d6b6
  art.fillStyle(0x27162e, .48).fillEllipse(0, 36, 114, 18)
  box(-48, -46, 96, 84, wood)
  box(-44, -30, 88, 60, 0x974048)
  for (const side of [-1, 1]) {
    const panel = side < 0 ? -42 : 16
    box(panel, -28, 26, 36, cream)
    for (let i = 1; i < 3; i++) {
      box(panel, -28 + i * 11, 26, 2, 0x9b5147)
      box(panel + i * 8, -28, 2, 35, 0x9b5147)
    }
    box(side * 47 - 1, -34, 2, 21, wood)
    art.fillStyle(0xff694c).fillEllipse(side * 47, -11, 13, 21)
    box(side * 47 - 3, -18, 6, 14, 0xffb059)
    for (const top of [-23, -2]) box(side * 47 - 4, top, 8, 4, wood)
  }
  box(-47, 10, 94, 24, 0x823746)
  for (let i = -43; i < 44; i += 8) box(i, 12, 3, 20, 0xb35e47)
  box(-50, 6, 100, 6, wood)
  box(-50, 6, 100, 3, cream)
  box(-49, -59, 98, 23, wood)
  box(-52, -56, 104, 5, 0x563553)
  box(-56, -51, 112, 5, 0x81506b)
  box(-58, -46, 116, 5, wood)
  for (let i = 0; i < 9; i++) {
    const left = -54 + i * 12
    box(left, -41, 12, 11, cafe && i % 2 ? cream : trim)
    box(left + 1, -30, 10, 3, cafe && i % 2 ? cream : edge)
  }
  if (!cafe) {
    box(-54, -39, 108, 3, cream)
    box(-54, -35, 108, 2, 0xff9145)
    for (const [i, color] of [0xff694c,0x69bb99,0xffba44].entries()) {
      box(19 + i * 7, -3, 6, 9, color)
      box(20 + i * 7, -6, 4, 3, cream)
    }
  } else {
    for (const left of [-37, 24]) {
      box(left, -4, 12, 10, 0xfffce4)
      box(left + 12, -2, 4, 6, cream)
      box(left + 1, -4, 10, 2, wood)
    }
  }
  scene.add.text(x, y - 60, cafe ? 'CAFÉ' : 'KONBINI', {
    fontSize: '17px', fontStyle: 'bold', color: '#ffe8ac', backgroundColor: '#381d38',
    padding: { x: 5, y: 1 },
  }).setOrigin(.5)
}

export function courtyardLight(scene: Scene, windows: number[][], reduced: boolean) {
  const shade = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, 0, 0).setOrigin(0)
  const glow = scene.add.graphics()
  for (const [x, y] of windows) {
    for (let radius = 56; radius > 0; radius -= 8) {
      glow.fillStyle(0xffab41, .085).fillCircle(x, y, radius)
    }
    glow.fillStyle(0xffeca4, .75).fillCircle(x, y, 4)
  }
  glow.setAlpha(0)
  let previous: Light | undefined
  return (mode: Light) => {
    if (previous === mode) return
    const light = lighting[mode]
    shade.setFillStyle(light.color)
    const duration = previous && !reduced ? 650 : 0
    previous = mode
    for (const [target, alpha] of [[shade, light.alpha], [glow, light.lamps]] as const) {
      scene.tweens.killTweensOf(target)
      if (duration) scene.tweens.add({ targets: target, alpha, duration })
      else target.setAlpha(alpha)
    }
  }
}
