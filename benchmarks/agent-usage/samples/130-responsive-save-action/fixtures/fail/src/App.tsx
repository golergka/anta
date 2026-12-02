import { useState } from 'react'

export function App() {
  const [saved, setSaved] = useState(false)
  return (
    <main>
      <button aria-label="⌘S" onClick={() => setSaved(true)}>
        💾
      </button>
      <span>⌘S</span>
      {saved && <p>Saved</p>}
    </main>
  )
}
