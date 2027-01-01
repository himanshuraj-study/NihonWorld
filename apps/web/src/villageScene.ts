import { drawShop, courtyardLight } from './villageArt.ts'
import { villageLight, type Light } from './villageLight.ts'
import { paintPerson, readLook, type Look } from './avatar.ts'
import type { VillagePeer } from './villagePresence.ts'
import Phaser from 'phaser'
import { neighbours, type Neighbour } from './neighbours.ts'
import { guide, stepDuration, teacher, trailStop, villageSize, type VillagePosition, type Direction } from './villageMap.ts'

const tile = villageSize.tile * 2
const width = villageSize.columns * tile
const height = villageSize.rows * tile
const openTrailSign = { x: 535, width: 30 }
type InteractionTarget = 'sensei' | 'aoi' | 'lower-sign' | 'upper-sign' | Neighbour['id']

function drawTrailSigns(scene: Phaser.Scene, open: boolean) {
  const art = scene.add.graphics()
  for (const row of open ? [0, 1] : [1]) {
    const x = open ? openTrailSign.x : 497
    const y = row * tile + 4
    const size = open ? openTrailSign.width : 42
    art.fillStyle(0x321c32, .4).fillEllipse(x + size / 2 + 3, y + 34, size + 8, 8)
    art.fillStyle(0x44293a).fillRect(x + 4, y + 9, 5, 27).fillRect(x + size - 9, y + 9, 5, 27)
    art.fillStyle(0x47283b).fillRect(x, y, size, 26)
    art.fillStyle(0x946047).fillRect(x + 2, y + 2, size - 4, 20)
    art.fillStyle(open ? 0xffdc9a : 0xbe755f).fillRect(x + 5, y + 4, size - 10, 15)
    art.fillStyle(0x60394a).fillRect(x + 3, y + 4, 2, 2).fillRect(x + size - 5, y + 4, 2, 2)
    const stop = trailStop({ x: 10, y: row })
    scene.add.text(x + size / 2, y + 11, open ? (stop === 0 ? 'き' : 'こ') : '×', {
      fontSize: '15px', fontFamily: 'sans-serif', color: '#382035',
    }).setOrigin(.5)
  }
}

function nameMarker(scene: Phaser.Scene, position: VillagePosition, name: string) {
  return scene.add.text(position.x * tile + 24, position.y * tile - 4, name, {
    fontSize: '18px', fontStyle: 'bold', color: '#fff4db', backgroundColor: '#352237',
    padding: { x: 5, y: 2 },
  }).setOrigin(.5, 1).setDepth(3)
}

function drawPlanters(scene: Phaser.Scene) {
  const g = scene.add.graphics()
  for (const [col, row] of [[0, 6], [15, 6], [8, 1]]) {
    const x = col * tile + 24
    const y = row * tile + 36
    g.fillStyle(0x341934, .38).fillEllipse(x + 3, y, 44, 10)
    g.fillStyle(0x422339).fillRect(x - 18, y - 16, 36, 17)
    g.fillStyle(0x934b42).fillRect(x - 16, y - 14, 32, 12)
    for (let i = -14; i <= 14; i += 7) {
      g.fillStyle(0xd58557).fillRect(x + i, y - 13, 2, 10)
    }
    g.fillStyle(0x512636).fillRect(x - 21, y - 18, 42, 6)
    g.fillStyle(0xffbc77).fillRect(x - 20, y - 17, 40, 2)
    for (let i = 0; i < 12; i++) {
      const cx = x - 17 + (i * 13) % 35
      const cy = y - 18 - (i * 7) % 13
      g.fillStyle(0x173544).fillRect(cx - 5, cy - 3, 10, 8)
      g.fillStyle(i % 2 ? 0x508754 : 0x97af46).fillRect(cx - 4, cy - 3, 5, 3)
      if (i % 3) {
        g.fillStyle(i % 2 ? 0xff849e : 0xffcad4).fillRect(cx - 3, cy - 1, 6, 3).fillRect(cx - 1, cy - 3, 3, 6)
        g.fillStyle(0xffdb76).fillRect(cx, cy, 2, 2)
      }
    }
  }
}

function animateCourtyard(scene: Phaser.Scene) {
  const lights = [[148, 151], [181, 122], [268, 122], [356, 151], [491, 57], [548, 57], [594, 186], [333, 436], [434, 436]]
  const glow = scene.add.graphics()
  const petals = scene.add.graphics().setDepth(2)
  scene.time.addEvent({
    delay: 50, loop: true,
    callback: () => {
      const seconds = scene.time.now / 1000
      glow.clear()
      for (const [cx, cy] of [[92, 169], [690, 186], [729, 290], [39, 290]]) {
        for (let i = 0; i < 4; i++) {
          const phase = seconds * .8 + i * 4 + cx
          const x = Math.round(cx + 33 * Math.sin(phase))
          const y = Math.round(cy + 15 * Math.cos(phase * 1.7))
          const light = (.5 + .5 * Math.sin(phase * 2)) ** 2
          glow.fillStyle(0xffdf65, light * .18).fillCircle(x, y, 5)
          glow.fillStyle(0xfff8ad, light).fillRect(x - 1, y - 1, 2, 2)
        }
      }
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

function drawPerson(g: Phaser.GameObjects.Graphics, direction: Direction, stride: number, look: Look, sensei = false, blink = false, inhale = false) {
  g.clear()
  g.fillStyle(0x281530, .45).fillEllipse(7, 20, 15, 4)
  paintPerson((x, y, w, h, color) => g.fillStyle(color).fillRect(x, y, w, h), direction, stride, look, sensei, blink, inhale)
  g.setScale(direction === 'left' ? -2 : 2, 2)
}

export function mountVillage(parent: HTMLElement, initial: VillagePosition, look: Look, trailOpen: boolean, onReady: () => void) {
  let light: ReturnType<typeof courtyardLight> | undefined
  const badges = new Map<string, Phaser.GameObjects.Text>()
  let position = initial
  let avatar: Phaser.GameObjects.Graphics | undefined
  let cues: Record<InteractionTarget, Phaser.GameObjects.Graphics> | undefined
  let facing: Direction = 'down'
  let lead = 1
  const peers = new Map<string, {
    sprite: Phaser.GameObjects.Graphics
    label: Phaser.GameObjects.Text
    target: VillagePosition
    facing: Direction
  }>()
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
        drawTrailSigns(this, trailOpen)
        drawPlanters(this)
        if (!reduced) animateCourtyard(this)
        const windows = [[110, 120], [268, 120], [372, 451]]
        for (const shop of neighbours) {
          if (shop.id !== 'cafe' && shop.id !== 'konbini') continue
          const x = shop.x * tile + tile / 2
          const y = shop.y * tile
          drawShop(this, x, y, shop.id === 'cafe')
          windows.push([x - 47, y - 11], [x + 47, y - 11])
        }
        light = courtyardLight(this, windows, reduced)
        light(villageLight(new Date().getHours()))
        const residentSprite = (point: VillagePosition, outfit: Look, teacher = false) => {
          const sprite = this.add.graphics().setPosition(point.x * tile + 10, point.y * tile)
          drawPerson(sprite, 'down', 0, outfit, teacher)
          if (reduced) return
          let frame = point.x + point.y
          let blinking = false
          let breathing = false
          this.time.addEvent({
            delay: 165 + point.x * 2, loop: true,
            callback: () => {
              frame++
              const blink = frame % 23 === 0
              const inhale = frame % 18 >= 10
              if (blink === blinking && inhale === breathing) return
              blinking = blink
              breathing = inhale
              drawPerson(sprite, 'down', 0, outfit, teacher, blink, inhale)
            },
          })
        }
        residentSprite(teacher, look, true)
        residentSprite(guide, { style: 'Bun', color: 'Jade' })
        const npcCue = (label: Phaser.GameObjects.Text) => {
          const bounds = label.getBounds()
          return this.add.graphics().setDepth(2).setVisible(false)
            .lineStyle(3, 0xffdf9f).strokeRoundedRect(bounds.x - 4, bounds.y - 3, bounds.width + 8, bounds.height + 6, 6)
        }
        const signCue = (row: number) => this.add.graphics().setDepth(3).setVisible(false)
          .lineStyle(3, 0xffdf9f).strokeRoundedRect(openTrailSign.x - 3, row * tile + 1, openTrailSign.width + 6, 32, 5)
        const marker = (id: string, point: VillagePosition, name: string) => {
          const label = nameMarker(this, point, name)
          const badge = this.add.text(label.getBounds().right + 4, point.y * tile - 5, '!', {
            fontSize: '19px', fontStyle: 'bold', color: '#321737', backgroundColor: '#ffda87',
            padding: { x: 5, y: 1 },
          }).setOrigin(0, 1).setDepth(4)
          badges.set(id, badge)
          if (!reduced) this.tweens.add({ targets: badge, y: badge.y - 5,
            duration: 900 + point.x * 22, yoyo: true, repeat: -1, ease: 'Sine.inOut' })
          return npcCue(label)
        }
        const resident = (person: Neighbour) => {
          residentSprite(person, person.look)
          return marker(person.id, person, person.name)
        }
        cues = {
          bakery: resident(neighbours[0]),
          garden: resident(neighbours[1]),
          festival: resident(neighbours[2]),
          cafe: resident(neighbours[3]),
          konbini: resident(neighbours[4]),
          sensei: marker('sensei', teacher, 'Sensei'),
          aoi: marker('aoi', guide, 'Aoi'),
          'lower-sign': signCue(1),
          'upper-sign': signCue(0),
        }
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
    updateSquare(mode: Light, done: string[], unlocked: boolean) {
      light?.(mode)
      for (const [id, badge] of badges) {
        const locked = id === 'sensei' ? !unlocked : id === 'aoi' && !trailOpen
        const complete = done.includes(id)
        badge.setVisible(!locked)
        const symbol = complete ? '✓' : '!'
        if (badge.text !== symbol) badge.setText(symbol).setBackgroundColor(complete ? '#91e6ca' : '#ffda87')
      }
    },
    showPeers(players: VillagePeer[]) {
      if (!avatar) return
      const scene = avatar.scene
      const present = new Set(players.map(player => player.marker))
      for (const [id, peer] of peers) {
        if (present.has(id)) continue
        scene.tweens.killTweensOf(peer.sprite)
        peer.sprite.destroy()
        peer.label.destroy()
        peers.delete(id)
      }
      for (const player of players) {
        const appearance = readLook({ style: player.style, color: player.color } as Partial<Look>)
        let peer = peers.get(player.marker)
        if (!peer) {
          const sprite = scene.add.graphics().setPosition(player.x * tile + 10, player.y * tile).setDepth(1)
          peer = { sprite, label: nameMarker(scene, player, player.display_name), target: player, facing: 'down' }
          drawPerson(sprite, peer.facing, 0, appearance)
          peers.set(player.marker, peer)
          continue
        }
        const { sprite, label, target } = peer
        label.setText(player.display_name)
        if (target.x === player.x && target.y === player.y) {
          if (!scene.tweens.isTweening(sprite)) drawPerson(sprite, peer.facing, 0, appearance)
          continue
        }
        const dx = player.x - target.x
        const dy = player.y - target.y
        const direction = dx ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down')
        peer.facing = direction
        peer.target = player
        const offset = direction === 'left' ? 38 : 10
        const previousOffset = sprite.scaleX < 0 ? 38 : 10
        scene.tweens.killTweensOf(sprite)
        sprite.x += offset - previousOffset
        const draw = (stride: number) => {
          drawPerson(sprite, direction, stride, appearance)
          label.setPosition(sprite.x - offset + 24, Math.max(20, sprite.y - 4))
        }
        if (reduced) {
          sprite.setPosition(player.x * tile + offset, player.y * tile)
          draw(0)
        } else {
          draw(0)
          const started = scene.time.now
          scene.tweens.add({ targets: sprite, x: player.x * tile + offset, y: player.y * tile,
            duration: stepDuration,
            onUpdate: () => draw(Math.round((scene.time.now - started) / stepDuration * 24)),
            onComplete: () => draw(0),
          })
        }
      }
    },
    markInteraction(target: InteractionTarget | null) {
      if (!cues) return
      for (const [name, cue] of Object.entries(cues)) cue.setVisible(name === target)
    },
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
      // Turning flips around the sprite's centre without shifting its feet.
      sprite.setPosition(xAt(next.x - dx), (next.y - dy) * tile)
      const startX = sprite.x
      const startY = sprite.y
      const foot = lead
      lead *= -1
      drawPerson(sprite, facing, 0, look)
      const trail = scene.add.graphics().setPosition((next.x - dx) * tile + 24, (next.y - dy) * tile + 39)
      sprite.setDepth(1)
      trail.fillStyle(0x54273e, .42)
      let contacts = 0
      scene.tweens.add({ targets: trail, alpha: 0, duration: 850, onComplete: () => trail.destroy() })
      scene.tweens.add({
        targets: sprite, x: xAt(next.x), y: next.y * tile, duration: stepDuration,
        onUpdate: () => {
          // Phaser updates each axis separately. Use the moving axis as the stride clock.
          const pixels = Math.round((dx ? (sprite.x - startX) * dx : (sprite.y - startY) * dy) / 2)
          sprite.setPosition(startX + dx * pixels * 2, startY + dy * pixels * 2)
          drawPerson(sprite, facing, foot * pixels, look)
          while (contacts < 3 && pixels >= 4 + contacts * 8) {
            const distance = ++contacts * 16
            const side = contacts % 2 ? -foot : foot
            trail.fillEllipse(dx * distance + (dy ? side * 4 : 0), dy * distance, dx ? 8 : 5, dx ? 5 : 8)
          }
        },
        onComplete: () => drawPerson(sprite, facing, 0, look),
      })
    },
    destroy() { game.destroy(true) },
  }
}
