const shortPlayerId = /^[1-9][0-9]{7}$/
const legacyPlayerId = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

export function parsePlayerId(input: string) {
  const id = input.trim().toLowerCase()
  return shortPlayerId.test(id) || legacyPlayerId.test(id) ? id : null
}
