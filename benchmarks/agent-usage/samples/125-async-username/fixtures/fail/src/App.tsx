import { useState } from 'react'
export function App() {
  const [v, setV] = useState('')
  return (
    <main>
      <input
        aria-label="Username"
        value={v}
        onChange={(e) => setV(e.target.value)}
      />
      <button>Submit</button>
    </main>
  )
}
