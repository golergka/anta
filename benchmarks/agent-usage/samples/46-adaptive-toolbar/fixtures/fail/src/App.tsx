import { useState } from 'react'
export function App() {
  const [status, setStatus] = useState('')
  return (
    <div style={{ display: 'flex', width: 520 }}>
      <button>Filter</button>
      <span style={{ flex: 1 }}></span>
      <button onClick={() => setStatus('Updated just now')}>Refresh</button>
      <button onClick={() => setStatus('Export started')}>Export</button>
      <p>{status}</p>
    </div>
  )
}
