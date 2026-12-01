import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [retries, setRetries] = useState(0)
  const [dismissals, setDismissals] = useState(0)
  const [dismissed, setDismissed] = useState(false)
  return <main>
    <h1>Sync</h1>
    <Banner defaultDismissed={dismissed} tone="critical" message="Sync failed" onDismiss={() => { setDismissed(true); setDismissals(count => count + 1) }} />
    <Button onClick={() => { setRetries(count => count + 1); setDismissed(false) }}>Retry</Button>
    <p>Retry attempts: <output aria-label="Retry attempts">{retries}</output></p>
    <p>Notices dismissed: <output>{dismissals}</output></p>
  </main>
}
