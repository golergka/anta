import { useState } from 'react'
import { Button, Progress } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [backup] = useState(0)
  const [upload, setUpload] = useState<number | null>(null)
  return <main>
    <h1>Transfers</h1>
    <Progress label="Backup" value={backup || false} hint="Waiting for worker" />
    <section aria-label="Upload">
      <Progress label="Upload" value={upload || false} />
      <Button onClick={() => setUpload(0)}>Start upload</Button>
      <Button onClick={() => setUpload(50)}>Advance upload</Button>
    </section>
  </main>
}
