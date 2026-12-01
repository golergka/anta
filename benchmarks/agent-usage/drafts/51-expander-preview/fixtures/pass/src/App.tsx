import { useState } from 'react'
import { Button, Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(false)
  return <main><h1>Releases</h1>
    <p role="status">{open ? 'Open' : 'Closed'}</p>
    <Button onClick={() => setOpen(true)}>Open notes</Button>
    <Expander title="Release notes" open={open} onStateChange={(_, { next }) => setOpen(next)}><p>Release notes body</p></Expander>
  </main>
}
