import { useState } from 'react'
import { Button, Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [downloads, setDownloads] = useState(0)
  return <main>
    <h1>Build artifacts</h1>
    <Expander title="Logs" actions={<Button onClick={() => setDownloads(n => n + 1)}>Download logs</Button>}>
      <p>Log details</p>
    </Expander>
    <Expander title="Reports" actions={<Button onClick={() => setDownloads(n => n + 1)}>Download report</Button>}><p>Report details</p></Expander>
    <output>Downloads: {downloads}</output>
  </main>
}
