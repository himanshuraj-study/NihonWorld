import { paintPerson, type Look } from './avatar.ts'
import Phaser from 'phaser'
import { stepDuration, teacher, villageSize, type VillagePosition, type Direction } from './villageMap.ts'

const tile = villageSize.tile * 2
const width = villageSize.columns * tile
const height = villageSize.rows * tile

function drawPerson(g: Phaser.GameObjects.Graphics, direction: Direction, stride: number, look: Look, sensei = false, blink = false) {
  g.clear()
  g.fillStyle(0x281530, .45).fillEllipse(7, 20, 15, 4)
  paintPerson((x, y, w, h, color) => g.fillStyle(color).fillRect(x, y, w, h), direction, stride, look, sensei, blink)
  g.setScale(direction === 'left' ? -2 : 2, 2)
}

export function mountVillage(parent: HTMLElement, initial: VillagePosition, look: Look, onReady: () => void) {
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
        const npc = this.add.graphics().setPosition(teacher.x * tile + 10, teacher.y * tile)
        drawPerson(npc, 'down', 0, look, true)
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
