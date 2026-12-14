import Phaser from 'phaser'
import { teacher, villageSize, type VillagePosition, type Direction } from './villageMap.ts'

const tile = villageSize.tile * 2
const width = villageSize.columns * tile
const height = villageSize.rows * tile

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

function drawPerson(g: Phaser.GameObjects.Graphics, direction: Direction, stride: number, sensei = false) {
  g.clear()
  const colors: Record<string, number> = {
    k: 0x241831, b: sensei ? 0x827588 : 0x392645, h: sensei ? 0xffead5 : 0x705074,
    s: 0xffc69c, w: 0xfff6d2, m: 0xae5658, r: 0xf38c83, p: sensei ? 0xffcf55 : 0xff82a6,
  }
  const sideways = direction === 'left' || direction === 'right'
  const lift = stride ? -1 : 0
  function box(x: number, y: number, w: number, h: number, color: number) {
    g.fillStyle(color).fillRect(x, y, w, h)
  }
  g.fillStyle(0x281530, .45).fillEllipse(7, 20, 15, 4)
  for (const sign of [-1, 1]) {
    const step = stride * sign
    const x = sideways ? 5 + 3 * step : 5 + 2 * sign
    const y = step < 0 ? 16 : 18
    box(x, y - 2, 4, 5, colors.k)
    box(x + 1, y, 3, 1, colors.w)
  }
  box(2, 11 + lift, 10, 7, colors.k)
  box(3, 11 + lift, 8, 6, colors.p)
  box(3, 14 + lift, 8, 2, 0x723456)
  box(6, 12 + lift, 2, 2, colors.w)
  for (const sign of sideways ? [1] : [-1, 1]) {
    const x = sideways ? 5 - stride * 2 : 5 + sign * 5
    box(x, 12 + lift, 4, 5, colors.k)
    box(x + 1, 13 + lift, 2, 3, colors.p)
    box(x + 1, 16 + lift + sign * stride, 2, 1, colors.s)
  }
  const head = sideways ? side : direction === 'up' ? back : front
  head.forEach((line, y) => [...line].forEach((pixel, x) => {
    if (pixel !== ' ') box(x, y + lift, 1, 1, colors[pixel])
  }))
  g.setScale(direction === 'left' ? -2 : 2, 2)
}

export function mountVillage(parent: HTMLElement, initial: VillagePosition, onReady: () => void) {
  let position = initial
  let avatar: Phaser.GameObjects.Graphics | undefined
  let facing: Direction = 'down'
  const xAt = (column: number) => column * tile + (facing === 'left' ? 38 : 10)
  const game = new Phaser.Game({
    type: Phaser.CANVAS, width, height, parent, pixelArt: true, banner: false,
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: {
      preload(this: Phaser.Scene) {
        this.load.image('school', import.meta.env.BASE_URL + 'square.png')
      },
      create(this: Phaser.Scene) {
        this.add.image(0, 0, 'school').setOrigin(0).setDisplaySize(width, height)
        const npc = this.add.graphics().setPosition(teacher.x * tile + 10, teacher.y * tile)
        drawPerson(npc, 'down', 0, true)
        this.add.text(teacher.x * tile + 24, teacher.y * tile - 3, '!', {
          font: 'bold 24px Arial', color: '#ffdf70', stroke: '#321a39', strokeThickness: 5,
        }).setOrigin(.5, 1)
        avatar = this.add.graphics().setPosition(xAt(position.x), position.y * tile)
        drawPerson(avatar, facing, 0)
        game.canvas.setAttribute('aria-hidden', 'true')
        onReady()
      },
    },
  })
  return {
    move(next: VillagePosition) {
      const dx = next.x - position.x
      const dy = next.y - position.y
      position = next
      if (!avatar || (!dx && !dy)) return
      const sprite = avatar
      const scene = sprite.scene
      scene.tweens.killTweensOf(sprite)
      facing = dx ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')
      sprite.setPosition(xAt(next.x - dx), (next.y - dy) * tile)
      scene.tweens.add({
        targets: sprite, x: xAt(next.x), y: next.y * tile, duration: 200,
        onUpdate: (tween: Phaser.Tweens.Tween) => {
          drawPerson(sprite, facing, [1, 0, -1, 0][Math.floor(tween.progress * 4) % 4])
        },
        onComplete: () => drawPerson(sprite, facing, 0),
      })
    },
    destroy() { game.destroy(true) },
  }
}
