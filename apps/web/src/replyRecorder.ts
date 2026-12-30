export function recordReply(
  onStart: () => void,
  onFinish: (clip: Blob | null) => void,
) {
  let recorder: MediaRecorder | undefined
  let stream: MediaStream | undefined
  let closed = false
  let timer: ReturnType<typeof setTimeout>
  const parts: Blob[] = []

  function release() {
    clearTimeout(timer)
    stream?.getTracks().forEach(track => track.stop())
    stream = undefined
  }

  function finish(clip: Blob | null, discard = false) {
    if (closed) return
    closed = true
    release()
    if (!discard) onFinish(clip)
  }

  function stop() {
    if (closed) return
    if (!recorder) return finish(null)
    try {
      if (recorder.state !== 'inactive') recorder.stop()
      release()
    } catch { finish(null) }
  }

  async function start() {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      if (closed) return release()
      recorder = new MediaRecorder(stream)
      recorder.ondataavailable = event => { if (event.data.size) parts.push(event.data) }
      recorder.onerror = () => finish(null)
      recorder.onstop = () => finish(parts.length ? new Blob(parts, { type: parts[0].type }) : null)
      recorder.start()
      timer = setTimeout(stop, 15000)
      onStart()
    } catch { finish(null) }
  }
  void start()
  return { stop, cancel: () => finish(null, true) }
}
