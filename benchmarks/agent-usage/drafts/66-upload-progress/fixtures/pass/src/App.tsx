import { useState } from 'react'
import { Button, Progress } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [uploaded, setUploaded] = useState(0)
  const [total, setTotal] = useState<number | null>(null)
  function receiveTotal() { setUploaded(4); setTotal(10) }
  return <main>
    <h1>File transfer</h1>
    <Progress label="Preflight" value={70} />
    <Progress label="Upload" value={total === null ? false : uploaded} max={total ?? 100} />
    <Button onClick={receiveTotal}>Receive total</Button>
  </main>
}
