import { useState } from 'react'

export function App() {
  const [url, setUrl] = useState('')
  return (
    <main>
      <label>Repository URL
        <input
          aria-label="Project address"
          aria-describedby="repo-hint"
          placeholder="Repository URL"
          value={url}
          onChange={event => setUrl(event.target.value)}
        />
      </label>
      <p id="repo-hint">Use an HTTPS repository URL</p>
      <button onClick={() => setUrl('')}>Clear URL</button>
    </main>
  )
}
