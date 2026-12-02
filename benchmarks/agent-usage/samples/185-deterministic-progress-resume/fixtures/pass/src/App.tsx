import { useEffect, useState } from 'react'
export function App() {
  const [v, setV] = useState(40),
    [c, setC] = useState(false),
    [running, setRunning] = useState(false)
  useEffect(() => {
    const start = setTimeout(() => setRunning(true), 300)
    return () => clearTimeout(start)
  }, [])
  useEffect(() => {
    if (c || !running) return
    const id = setInterval(() => setV((x) => Math.min(100, x + 5)), 50)
    return () => clearInterval(id)
  }, [c, running])
  return (
    <main>
      <div
        role="progressbar"
        aria-label="Indexing files"
        aria-valuenow={v}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        {v}%
      </div>
      {c ? (
        <>
          <p>Indexing canceled</p>
          <button
            onClick={() => {
              setC(false)
              setRunning(true)
            }}
          >
            Resume indexing
          </button>
        </>
      ) : (
        <button onClick={() => setC(true)}>Cancel indexing</button>
      )}
    </main>
  )
}
