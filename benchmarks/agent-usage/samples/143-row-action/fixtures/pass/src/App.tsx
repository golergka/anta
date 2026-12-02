import { useState } from 'react'
export function App() {
  const [detail, setDetail] = useState('')
  const [starred, setStarred] = useState<string[]>([])
  return (
    <main>
      <h1>Deployments</h1>
      {['Staging', 'Production'].map((name) => (
        <div data-row={name} key={name} onClick={() => setDetail(name)}>
          <button aria-label={`Open ${name}`} onClick={() => setDetail(name)}>
            {name}
          </button>
          <button
            aria-label={`Star ${name}`}
            aria-pressed={starred.includes(name)}
            onClick={(event) => {
              event.stopPropagation()
              setStarred((items) =>
                items.includes(name)
                  ? items.filter((item) => item !== name)
                  : [...items, name],
              )
            }}
          >
            Star
          </button>
        </div>
      ))}
      <h2>{detail || 'No deployment selected'}</h2>
    </main>
  )
}
