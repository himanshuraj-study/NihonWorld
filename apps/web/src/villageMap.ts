import { neighbours } from './neighbours.ts'

export type VillagePosition = { x: number; y: number }
export type Direction = 'up' | 'down' | 'left' | 'right'

export const villageSize = { columns: 16, rows: 10, tile: 24 }
export const stepDuration = 420
export const villageStart = { x: 2, y: 7 }
export const teacher = { x: 4, y: 4 }
export const guide = { x: 9, y: 2 }

export function nearGuide(position: VillagePosition) {
  return Math.abs(position.x - guide.x) + Math.abs(position.y - guide.y) === 1
}
export const school = { x: 2, y: 1, width: 6, height: 3 }
export const trees = [
  { x: 0, y: 1 }, { x: 1, y: 3 }, { x: 0, y: 8 }, { x: 5, y: 8 },
  { x: 8, y: 1 }, { x: 9, y: 3 }, { x: 13, y: 1 }, { x: 15, y: 3 }, { x: 12, y: 8 }, { x: 15, y: 8 },
]
export const square = { x: 10, y: 3, width: 5, height: 4 }
export const fountain = { x: 12, y: 4 }

const steps: Record<Direction, VillagePosition> = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
}

function sameTile(a: VillagePosition, b: VillagePosition) {
  return a.x === b.x && a.y === b.y
}

export function trailStop(position: VillagePosition) {
  if (position.x !== 10) return null
  if (position.y === 1) return 0
  if (position.y === 0) return 1
  return null
}

export function moveInVillage(position: VillagePosition, direction: Direction, trailOpen = false): VillagePosition {
  const step = steps[direction]
  const next = { x: position.x + step.x, y: position.y + step.y }
  if (!trailOpen && trailStop(next) !== null) return position
  const outside = next.x < 0 || next.y < 0 || next.x >= villageSize.columns || next.y >= villageSize.rows
  const insideSchool = next.x >= school.x && next.x < school.x + school.width
    && next.y >= school.y && next.y < school.y + school.height
  const garden = (next.y < 2 && next.x !== 10) || (next.y < 4 && next.x < 8)
    || (next.y < 5 && next.x >= 12) || next.x === 0 || next.x === 15
    || (next.y === 9 && next.x !== 7 && next.x !== 8)
    || (next.y === 8 && (next.x < 2 || next.x > 13))
  if (outside || insideSchool || garden || sameTile(next, teacher) || sameTile(next, guide) || sameTile(next, fountain)
    || neighbours.some(npc => sameTile(next, npc))) {
    return position
  }
  return next
}

export function canTalkToTeacher(position: VillagePosition) {
  return Math.abs(position.x - teacher.x) + Math.abs(position.y - teacher.y) === 1
}

export function beside(a: VillagePosition, b: VillagePosition) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1
}

export function walkTo(start: VillagePosition, target: VillagePosition, trailOpen: boolean) {
  const queue = [{ tile: start, path: [] as VillagePosition[] }]
  const seen = new Set([start.y * villageSize.columns + start.x])
  for (const { tile, path } of queue) {
    if (beside(tile, target)) return path
    for (const direction of Object.keys(steps) as Direction[]) {
      const next = moveInVillage(tile, direction, trailOpen)
      const key = next.y * villageSize.columns + next.x
      if (seen.has(key)) continue
      seen.add(key)
      queue.push({ tile: next, path: [...path, next] })
    }
  }
  return null
}
