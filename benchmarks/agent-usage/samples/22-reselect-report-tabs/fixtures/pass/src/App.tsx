import { useState } from 'react'
export function App() {
  const [view, setView] = useState('summary')
  const [detail, setDetail] = useState(true)
  const choose = (next: string) => {
    if (next === view) {
      setView('summary')
      setDetail(false)
    } else {
      setView(next)
      setDetail(true)
    }
  }
  return (
    <main>
      <h1>Quarterly report</h1>
      <div role="tablist" aria-label="Report view">
        {['summary', 'details'].map((name) => (
          <button
            key={name}
            role="tab"
            aria-selected={view === name}
            onClick={() => choose(name)}
          >
            {name === 'summary' ? 'Summary' : 'Details'}
          </button>
        ))}
      </div>
      <h2>{view === 'summary' ? 'Summary' : 'Details'}</h2>
      {detail && (
        <aside>
          <h2>Detached report detail</h2>
          <p>{view === 'summary' ? 'Summary detail' : 'Detailed breakdown'}</p>
        </aside>
      )}
    </main>
  )
}
