import Phaser from 'phaser'
import { fountain, school, square, teacher, trees, villageSize, type VillagePosition } from './villageMap.ts'

const { tile, columns, rows } = villageSize
const width = columns * tile
const height = rows * tile

function paintVillage(graphics: Phaser.GameObjects.Graphics) {
  function rect(x: number, y: number, w: number, h: number, color: number) {
    graphics.fillStyle(color).fillRect(x, y, w, h)
  }

  rect(0, 0, width, height, 0x384c48)
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const tone = (col * 7 + row * 13) % 5
      rect(col * tile, row * tile, tile, tile, tone === 0 ? 0x405954 : 0x384c48)
      rect(col * tile + 4 + tone * 2, row * tile + 4 + tone, 5, 2, 0x60736a)
    }
  }

  rect(0, 5 * tile, width, tile, 0x9f7d82)
  rect(2 * tile, 6 * tile, tile, 4 * tile, 0x9f7d82)
  rect(4 * tile, 4 * tile, tile, tile, 0x9f7d82)
  for (let x = 6; x < width; x += 16) rect(x, 5 * tile + 18, 6, 2, 0xc2a192)

  const plazaX = square.x * tile
  const plazaY = square.y * tile
  rect(plazaX, plazaY, square.width * tile, square.height * tile, 0x795e74)
  for (let y = 0; y < square.height * tile; y += 12) {
    for (let x = 0; x < square.width * tile; x += 12) {
      rect(plazaX + x + 1, plazaY + y + 1, 10, 10, 0xab89a0)
    }
  }
  rect(fountain.x * tile + 2, fountain.y * tile + 3, 20, 18, 0x4e727d)
  rect(fountain.x * tile + 6, fountain.y * tile + 7, 12, 10, 0x9edbd1)
  rect(fountain.x * tile + 11, fountain.y * tile + 5, 2, 10, 0xe4f5e8)

  const sx = school.x * tile
  const sy = school.y * tile
  rect(sx + 4, sy + 25, 136, 45, 0xd4a697)
  rect(sx + 4, sy + 64, 136, 6, 0x674959)
  for (let layer = 0; layer < 6; layer++) {
    rect(sx + layer * 5, sy + 26 - layer * 5, 144 - layer * 10, 5, layer % 2 === 0 ? 0x67405f : 0x795476)
  }
  rect(sx, sy + 31, 144, 4, 0x3c263d)
  rect(sx + 62, sy + 46, 20, 24, 0x53364a)
  for (const offset of [21, 103]) {
    rect(sx + offset, sy + 43, 20, 15, 0x8b5b60)
    rect(sx + offset + 2, sy + 45, 16, 11, 0xf3c78c)
    rect(sx + offset + 9, sy + 45, 2, 11, 0x8b5b60)
  }

  for (const { x, y } of trees) {
    const left = x * tile
    const top = y * tile
    rect(left + 10, top + 13, 5, 10, 0x65504b)
    rect(left + 3, top + 6, 19, 12, 0x9e5979)
    rect(left + 6, top + 2, 13, 13, 0xe0a0b8)
    rect(left + 2, top + 9, 19, 6, 0xbc7697)
    rect(left + 9, top + 5, 4, 3, 0xffd1df)
  }
}

function drawPerson(graphics: Phaser.GameObjects.Graphics, cloak: number) {
  graphics.fillStyle(0x2d2530).fillRect(6, 18, 12, 4)
  graphics.fillStyle(cloak).fillRect(7, 12, 10, 8)
  graphics.fillStyle(0xe8b7a4).fillRect(8, 6, 8, 8)
  graphics.fillStyle(0x3d293f).fillRect(7, 4, 10, 4)
  graphics.fillStyle(0x3d293f).fillRect(9, 10, 2, 2).fillRect(14, 10, 2, 2)
}

export function mountVillage(parent: HTMLElement, initial: VillagePosition, onReady: () => void) {
  let position = initial
  let avatar: Phaser.GameObjects.Graphics | undefined
  const game = new Phaser.Game({
    type: Phaser.CANVAS,
    width,
    height,
    parent,
    pixelArt: true,
    banner: false,
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    scene: {
      create(this: Phaser.Scene) {
        paintVillage(this.add.graphics())
        const npc = this.add.graphics().setPosition(teacher.x * tile, teacher.y * tile)
        drawPerson(npc, 0xf0ce86)
        avatar = this.add.graphics().setPosition(position.x * tile, position.y * tile)
        drawPerson(avatar, 0xf2abc9)
        game.canvas.setAttribute('aria-hidden', 'true')
        onReady()
      },
    },
  })

  return {
    move(next: VillagePosition) {
      position = next
      avatar?.setPosition(next.x * tile, next.y * tile)
    },
    destroy() { game.destroy(true) },
  }
}
