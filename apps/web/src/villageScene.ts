import { paintPerson, type Look } from './avatar.ts'
import Phaser from 'phaser'
import { guide, stepDuration, teacher, villageSize, type VillagePosition, type Direction } from './villageMap.ts'

const tile = villageSize.tile * 2
const width = villageSize.columns * tile
const height = villageSize.rows * tile

function animateCourtyard(scene: Phaser.Scene) {
  const lights = [[148, 151], [181, 122], [268, 122], [356, 151], [491, 57], [548, 57], [594, 186], [333, 436], [434, 436]]
  const glow = scene.add.graphics()
  const petals = scene.add.graphics().setDepth(2)
  scene.time.addEvent({
    delay: 50, loop: true,
    callback: () => {
      const seconds = scene.time.now / 1000
      glow.clear()
      lights.forEach(([x, y], index) => {
        const pulse = 1 + .3 * Math.sin(seconds * 3 + index) + .13 * Math.sin(seconds * 9 + index * 5)
        for (let radius = 5; radius <= 26; radius += 3) {
          glow.fillStyle(0xffbd55, .055 * pulse).fillCircle(x, y, radius)
        }
      })
      // The bamboo spout lands just above the centre of the stone basin.
      const ripple = seconds % 1
      glow.lineStyle(1, 0xe2fcff, 1 - ripple).strokeEllipse(633, 191, 4 + ripple * 22, 2 + ripple * 5)
      glow.fillStyle(0xd5fbff).fillRect(634, 173 + Math.floor(seconds * 42) % 16, 1, 3)
      petals.clear()
      for (let i = 0; i < 34; i++) {
        const y = (seconds * (22 + i % 11) + i * 97) % height
        const x = (i * 179 + y * .32 + 25 * Math.sin(seconds + i) + width) % width
        const edge = Math.min(1, y / 32, (height - y) / 32)
        const tilt = Math.round(Math.cos(seconds * 3 + i))
        petals.fillStyle(i % 2 ? 0xffc8e2 : 0xff94c3, .9 * edge)
        petals.fillRect(Math.floor(x), Math.floor(y), 3, 2)
        petals.fillRect(Math.floor(x) + 2, Math.floor(y) + tilt, 2, 2)
      }
    },
  })
}

function drawPerson(g: Phaser.GameObjects.Graphics, direction: Direction, stride: number, look: Look, sensei = false, blink = false) {
  g.clear()
  g.fillStyle(0x281530, .45).fillEllipse(7, 20, 15, 4)
  paintPerson((x, y, w, h, color) => g.fillStyle(color).fillRect(x, y, w, h), direction, stride, look, sensei, blink)
  g.setScale(direction === 'left' ? -2 : 2, 2)
}

export function mountVillage(parent: HTMLElement, initial: VillagePosition, look: Look, trailOpen: boolean, onReady: () => void) {
  let position = initial
  let avatar: Phaser.GameObjects.Graphics | undefined
  let facing: Direction = 'down'
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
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
        const signs = this.add.graphics()
        for (const row of trailOpen ? [0, 1] : [1]) {
          const x = (trailOpen ? 11 : 10) * tile
          const y = row * tile
          signs.fillStyle(0x482338).fillRect(x + 20, y + 20, 8, 26).fillRect(x, y + 4, tile, 32)
          signs.fillStyle(trailOpen ? 0xffdf98 : 0xff99b4).fillRect(x + 3, y + 7, tile - 6, 26)
          this.add.text(x + 24, y + 20, trailOpen ? (row ? 'き' : 'こ') : '×',
            { fontSize: '22px', fontFamily: 'sans-serif', color: '#482338' }).setOrigin(0.5)
        }
        if (!reduced) animateCourtyard(this)
        const npc = this.add.graphics().setPosition(teacher.x * tile + 10, teacher.y * tile)
        drawPerson(npc, 'down', 0, look, true)
        const aoi = this.add.graphics().setPosition(guide.x * tile + 10, guide.y * tile)
        drawPerson(aoi, 'down', 0, { style: 'Bun', color: 'Jade' }, false)
        this.add.text(guide.x * tile + 24, guide.y * tile - 8, 'Aoi', {
          fontSize: '18px', color: '#fff6df', stroke: '#301e38', strokeThickness: 4,
        }).setOrigin(0.5, 1)
        this.add.text(teacher.x * tile + 24, teacher.y * tile - 3, '!', {
          font: 'bold 24px Arial', color: '#ffdf70', stroke: '#321a39', strokeThickness: 5,
        }).setOrigin(.5, 1)
        avatar = this.add.graphics().setPosition(xAt(position.x), position.y * tile)
        drawPerson(avatar, facing, 0, look)
        if (!reduced) {
          const player = avatar
          this.time.addEvent({
            delay: 3400, loop: true,
            callback: () => {
              if (this.tweens.isTweening(player)) return
              drawPerson(player, facing, 0, look, false, true)
              this.time.delayedCall(145, () => {
                if (!this.tweens.isTweening(player)) drawPerson(player, facing, 0, look)
              })
            },
          })
        }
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
      if (reduced) {
        sprite.setPosition(xAt(next.x), next.y * tile)
        drawPerson(sprite, facing, 0, look)
        return
      }
      sprite.setPosition(xAt(next.x - dx), (next.y - dy) * tile)
      const trail = scene.add.graphics().setPosition((next.x - dx) * tile + 24, (next.y - dy) * tile + 39)
      sprite.setDepth(1)
      trail.fillStyle(0x54273e, .42)
      for (const foot of [-1, 1]) {
        const distance = (foot + 1) * 12
        trail.fillEllipse(dx * distance + dy * foot * 4, dy * distance + dx * foot * 4, dx ? 8 : 5, dx ? 5 : 8)
      }
      scene.tweens.add({ targets: trail, alpha: 0, duration: 850, onComplete: () => trail.destroy() })
      scene.tweens.add({
        targets: sprite, x: xAt(next.x), y: next.y * tile, duration: stepDuration,
        onUpdate: (tween: Phaser.Tweens.Tween) => {
          const frame = Math.min(7, Math.floor(tween.progress * 8))
          drawPerson(sprite, facing, [0, 1, 1, 0, 0, -1, -1, 0][frame], look)
        },
        onComplete: () => drawPerson(sprite, facing, 0, look),
      })
    },
    destroy() { game.destroy(true) },
  }
}
