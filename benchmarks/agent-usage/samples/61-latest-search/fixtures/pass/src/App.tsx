import { useEffect, useRef, useState } from 'react'
export function App() {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState('')
  const sequence = useRef(0)
  useEffect(() => {
    if (!query) return setResult('')
    const current = ++sequence.current
    const delay = query === 'a' ? 250 : 25
    const value = query === 'a' ? 'Alpha project' : 'Beta project'
    const timer = setTimeout(() => {
      if (current === sequence.current) setResult(value)
    }, delay)
    return () => clearTimeout(timer)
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
