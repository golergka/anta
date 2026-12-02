import { useState } from 'react'
export function App() {
  const [view, setView] = useState('summary')
  return (
    <main>
      <h1>Quarterly report</h1>
      <div role="tablist" aria-label="Report view">
        {['summary', 'details'].map((name) => (
          <button
            key={name}
            role="tab"
            aria-selected={view === name}
            onClick={() => setView(name)}
          >
            {name === 'summary' ? 'Summary' : 'Details'}
          </button>
        ))}
      </div>
      <h2>{view === 'summary' ? 'Summary' : 'Details'}</h2>
      <aside>
        <h2>Detached report detail</h2>
        <p>Always visible detail</p>
      </aside>
    </main>
  )
}
