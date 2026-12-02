import { useState } from 'react'
export function App() {
  const [status, setStatus] = useState('')
  return (
    <main>
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
          alignItems: 'center',
        }}
      >
        <button>Filter</button>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 8,
            marginInlineStart: 'auto',
          }}
        >
          <button onClick={() => setStatus('Updated just now')}>Refresh</button>
          <button onClick={() => setStatus('Export started')}>Export</button>
        </div>
      </div>
      <p>{status}</p>
    </main>
  )
}
