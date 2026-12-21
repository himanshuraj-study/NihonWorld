export function readAuthCallback(url: URL) {
  const fragment = new URLSearchParams(url.hash.slice(1))
  const parameters = [url.searchParams, fragment]
  if (parameters.some(params => params.has('error') || params.has('error_code') || params.has('error_description'))) {
    return 'error'
  }
  return url.searchParams.has('code') ? 'code' : 'none'
}

export const invalidAuthLink = 'This link is invalid or expired, or was opened in a different browser. Request a fresh link and open it in the browser you used to request it.'

export function recoveryPasswordError(password: string, confirmation: string) {
  if (password !== confirmation) return 'The new passwords don’t match.'
  if (password.length < 8) return 'Use at least 8 characters.'
  if (new TextEncoder().encode(password).length > 72) return 'Choose a password that fits within 72 bytes. Some characters use several bytes.'
  return ''
}
