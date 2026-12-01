import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [retries, setRetries] = useState(0)
  const [dismissals, setDismissals] = useState(0)
  return <main>
    <h1>Sync</h1>
    <Banner tone="critical" message="Sync failed" onDismiss={() => setDismissals(count => count + 1)} />
    <p>Retry attempts: <output aria-label="Retry attempts">{retries}</output></p>
    <p>Notices dismissed: <output>{dismissals}</output></p>
  </main>
}
