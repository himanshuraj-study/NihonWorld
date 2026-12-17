const accountsKey = 'nihonworld.demo.accounts'
const sessionKey = 'nihonworld.demo.session'
const starterHandle = 'sakura'
const validHandle = /^[a-z0-9][a-z0-9-]{2,19}$/

export function readDemoAccounts(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(accountsKey) ?? '[]')
    if (Array.isArray(saved)) {
      return [...new Set([starterHandle, ...saved.filter(
        (item): item is string => typeof item === 'string' && validHandle.test(item),
      )])]
    }
  } catch {
    // The starter account is available even if the saved list cannot be read.
  }
  return [starterHandle]
}

export function readDemoSession(): string | null {
  try {
    const handle = localStorage.getItem(sessionKey)
    return handle && readDemoAccounts().includes(handle) ? handle : null
  } catch {
    return null
  }
}

export function openDemoSession(input: string, create: boolean): string {
  const handle = input.trim().toLowerCase()
  if (!validHandle.test(handle)) {
    throw new Error('Use a nickname with 3–20 letters, numbers or hyphens. Start with a letter or number.')
  }
  const accounts = readDemoAccounts()
  if (create && accounts.includes(handle)) {
    throw new Error('That nickname already exists. Sign in or choose a different one.')
  }
  if (!create && !accounts.includes(handle)) {
    throw new Error('No demo profile has that nickname. Try sakura or create a profile.')
  }
  try {
    if (create) localStorage.setItem(accountsKey, JSON.stringify([...accounts, handle]))
    localStorage.setItem(sessionKey, handle)
  } catch {
    throw new Error('Browser storage is unavailable. Check your settings and try again.')
  }
  return handle
}

export function closeDemoSession() {
  localStorage.removeItem(sessionKey)
}
