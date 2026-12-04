import { useRef, useState } from 'react'
export function App() {
  const [ready, setReady] = useState(true)
  const [visible, setVisible] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  const started = useRef(0)
  const remaining = useRef(5000)
  function resume() {
    started.current = Date.now()
    timer.current = setTimeout(() => setVisible(false), remaining.current)
  }
  function pause() {
    clearTimeout(timer.current)
    remaining.current -= Date.now() - started.current
  }
  function archive() {
    clearTimeout(timer.current)
    setReady(false)
    setVisible(true)
    remaining.current = 5000
    resume()
  }
  function undo() {
    clearTimeout(timer.current)
    setVisible(false)
    setReady(true)
  }
  return (
    <main>
      <p>{ready ? 'Report ready' : 'Report archived'}</p>
      <button onClick={archive}>Archive report</button>
      {visible && (
        <div role="status">
          <span>Report archived</span>
          <button onFocus={pause} onBlur={resume} onClick={undo}>
            Undo
          </button>
        </div>
      )}
    </main>
  )
}
