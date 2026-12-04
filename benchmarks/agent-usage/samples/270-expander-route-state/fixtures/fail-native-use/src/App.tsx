import { useState } from 'react'
export function App() {
  const [section, setSection] = useState(
    new URLSearchParams(location.search).get('section') || 'summary',
  )
  const select = (next: string) => {
    history.pushState({}, '', `?section=${next}`)
    setSection(next)
  }
  return (
    <main>
      {['summary', 'details'].map((name) => (
        <details
          key={name}
          open={section === name}
          onClick={(event) => {
            event.preventDefault()
            select(name)
          }}
        >
          <summary>{name === 'summary' ? 'Summary' : 'Details'}</summary>
          <p>{name} content</p>
        </details>
      ))}
    </main>
  )
}
