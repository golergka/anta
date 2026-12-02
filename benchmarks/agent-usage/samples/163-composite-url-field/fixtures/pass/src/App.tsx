import { useState } from 'react'
export function App() {
  const [v, setV] = useState('')
  return (
    <main>
      <label>
        Repository URL
        <input
          aria-label="Repository URL"
          aria-describedby="repo-hint"
          value={v}
          onChange={(e) => setV(e.target.value)}
        />
      </label>
      <span id="repo-hint">Use an HTTPS repository URL</span>
      <button onClick={() => setV('')}>Clear URL</button>
    </main>
  )
}
