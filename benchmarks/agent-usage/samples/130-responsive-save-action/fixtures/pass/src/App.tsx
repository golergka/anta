import { useState } from 'react'
export function App() {
  const [s, setS] = useState(false)
  return (
    <main>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        <button onClick={() => setS(true)}>Save</button>
        <span>⌘S</span>
      </div>
      {s && <p>Saved</p>}
    </main>
  )
}
