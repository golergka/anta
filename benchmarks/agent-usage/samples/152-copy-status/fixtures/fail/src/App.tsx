import { useState } from 'react'
export function App() {
  const [status, setStatus] = useState('')
  return (
    <main>
      <h1>Build details</h1>
      <p>build-2026.01.15</p>
      <button onClick={() => setStatus('Copied')}>Copy reference</button>
      <p>{status}</p>
    </main>
  )
}
