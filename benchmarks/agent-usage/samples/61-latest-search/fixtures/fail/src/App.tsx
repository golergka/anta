import { useEffect, useState } from 'react'
export function App() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('')
  useEffect(() => {
    if (!query) return setResult('')
    const delay = query === 'a' ? 250 : 25
    const value = query === 'a' ? 'Alpha project' : 'Beta project'
    setTimeout(() => setResult(value), delay)
  }, [query])
  return (
    <main>
      <h1>Projects</h1>
      <label>
        Project search
        <input
          aria-label="Project search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <p role="status">{result}</p>
    </main>
  )
}
