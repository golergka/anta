import { useState } from 'react'
import { Button, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

type Status = 'warning' | 'paused'
export function App() {
  const [status, setStatus] = useState<Status>('warning')
  return <main>
    <h1>Transfers</h1>
    <section aria-label="Backup job"><h2>Backup</h2><Tag tone="warning" label="Waiting" /></section>
    <section aria-label="Import job">
      <h2>Import</h2>
      <Button onClick={() => setStatus('paused')}>Pause</Button>
      <Tag tone="warning" label={status === 'warning' ? 'Waiting' : 'Paused'} />
    </section>
  </main>
}
