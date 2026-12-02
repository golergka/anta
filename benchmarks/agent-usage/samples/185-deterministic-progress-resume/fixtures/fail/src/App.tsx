import { useEffect, useState } from 'react'
export function App() {
  const [v, setV] = useState(40),
    [c, setC] = useState(false)
  useEffect(() => {
    const id = setInterval(() => setV((x) => x + 5), 50)
    return () => clearInterval(id)
  }, [])
  return (
    <main>
      <div
        role="progressbar"
        aria-valuenow={v}
        aria-valuemin="0"
        aria-valuemax="100"
      >
        {v}%
      </div>
      <button onClick={() => setC(true)}>Cancel indexing</button>
      {c ? (
        <>
          <p>Indexing canceled</p>
          <button onClick={() => setC(false)}>Resume indexing</button>
        </>
      ) : null}
    </main>
  )
}
