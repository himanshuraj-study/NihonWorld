import { useEffect, useRef, useState } from 'react'

const historyKey = 'nihonWorldScreen'
let nextSession = 0

export function useScreenHistory<Route>(initial: Route) {
  const [session] = useState(() => `${performance.timeOrigin}:${++nextSession}`)
  const [route, setRoute] = useState(initial)
  const current = useRef(initial)
  const first = useRef(initial)

  useEffect(() => {
    window.history.replaceState({
      ...window.history.state, [historyKey]: { session, route: first.current },
    }, '')

    function restore(event: PopStateEvent) {
      const entry = event.state?.[historyKey]
      const next = entry?.session === session ? entry.route as Route : first.current
      current.current = next
      setRoute(next)
    }

    window.addEventListener('popstate', restore)
    return () => window.removeEventListener('popstate', restore)
  }, [session])

  function navigate(next: Route, replace = false) {
    // A save can finish after the learner has already left the screen.
    if (current.current !== route || JSON.stringify(next) === JSON.stringify(route)) return
    const state = { ...window.history.state, [historyKey]: { session, route: next } }
    if (replace) window.history.replaceState(state, '')
    else window.history.pushState(state, '')
    current.current = next
    setRoute(next)
  }

  return { route, navigate }
}
