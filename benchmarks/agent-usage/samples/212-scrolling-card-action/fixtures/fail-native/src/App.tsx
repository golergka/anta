import { useState } from 'react'
export function App() {
  const [time, setTime] = useState('Before refresh')
  return (
    <main>
      <header>
        <span>Service health</span>
        <button onClick={() => setTime('Updated just now')}>Refresh</button>
      </header>
      <div
        aria-label="Incident history"
        style={{ height: 100, overflow: 'auto' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Incident {i + 1}</p>
        ))}
      </div>
      <p>Last refreshed: {time}</p>
    </main>
  )
}
