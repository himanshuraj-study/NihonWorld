const playerIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export function parsePlayerId(input: string) {
  const id = input.trim().toLowerCase()
  return playerIdPattern.test(id) ? id : null
}
