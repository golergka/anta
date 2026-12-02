import { useRef, useState } from 'react'
export function App() {
  const [ready, setReady] = useState(true)
  const [visible, setVisible] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>()
  function archive() {
    setReady(false)
    setVisible(true)
    timer.current = setTimeout(() => setVisible(false), 5000)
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
          <button onFocus={() => clearTimeout(timer.current)} onClick={undo}>
            Undo
          </button>
        </div>
      )}
    </main>
  )
}
