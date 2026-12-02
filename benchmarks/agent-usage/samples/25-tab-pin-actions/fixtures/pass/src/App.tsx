import { useState } from 'react'
export function App() {
  const [view, setView] = useState('open')
  const [pinned, setPinned] = useState<Record<string, boolean>>({
    open: false,
    shared: false,
  })
  return (
    <main>
      <h1>Projects</h1>
      <div role="tablist" aria-label="Project view">
        {[
          ['open', 'Open'],
          ['shared', 'Shared'],
        ].map(([value, label]) => (
          <div key={value} className="tab-row">
            <button
              role="tab"
              aria-selected={view === value}
              onClick={() => setView(value)}
            >
              {label}
            </button>
            <button
              aria-label={`Pin ${label}`}
              aria-pressed={pinned[value]}
              onClick={() =>
                setPinned((state) => ({ ...state, [value]: !state[value] }))
              }
            >
              Pin
            </button>
            <span>{pinned[value] ? 'Pinned' : 'Not pinned'}</span>
          </div>
        ))}
      </div>
      <h2>{view === 'open' ? 'Open' : 'Shared'}</h2>
    </main>
  )
}
