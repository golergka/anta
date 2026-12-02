import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(['README.md', 'query.sql'])
  const [active, setActive] = useState('README.md')
  const close = (name: string) => {
    const remaining = open.filter((item) => item !== name)
    setOpen(remaining)
    if (name === active && remaining[0]) {
      setActive(remaining[0])
      requestAnimationFrame(() =>
        document.querySelector(`[data-file="${remaining[0]}"]`)?.focus(),
      )
    }
  }
  return (
    <main>
      <h1>Editor</h1>
      <div role="tablist" aria-label="Open files">
        {open.map((name) => (
          <div key={name}>
            <button
              role="tab"
              data-file={name}
              aria-selected={active === name}
              onClick={() => setActive(name)}
            >
              {name}
            </button>
            <button aria-label={`Close ${name}`} onClick={() => close(name)}>
              ×
            </button>
          </div>
        ))}
      </div>
      <h2>{active}</h2>
    </main>
  )
}
