import { useState } from 'react'
import { Button, Card, Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [downloads, setDownloads] = useState(0)
  return <main>
    <h1>Build artifacts</h1>
    <Card header={<div><span>Logs</span><Button onClick={() => setDownloads(n => n + 1)}>Download logs</Button></div>}>
      <p>Log details</p>
    </Card>
    <Expander title="Reports" actions={<Button onClick={() => setDownloads(n => n + 1)}>Download report</Button>}><p>Report details</p></Expander>
    <output>Downloads: {downloads}</output>
  </main>
}
