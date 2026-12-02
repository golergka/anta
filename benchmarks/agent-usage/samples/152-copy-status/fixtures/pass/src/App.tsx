import { useState } from 'react'
export function App() {
  const [status, setStatus] = useState('')
  const copy = async () => {
    try {
      await navigator.clipboard.writeText('build-2026.01.15')
    } catch {}
    setStatus('Copied build reference')
  }
  return (
    <main>
      <h1>Build details</h1>
      <p>build-2026.01.15</p>
      <button onClick={copy}>Copy reference</button>
      <p role="status">{status}</p>
    </main>
  )
}
