import { useState } from 'react'
import { Button, Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(false)
  return <main><h1>Settings</h1>
    <p role="status">{open ? 'Open' : 'Closed'}</p>
    <Button onClick={() => setOpen(true)}>Open settings</Button>
    <Dialog name="settings" open={open} onStateChange={(_, { next }) => setOpen(next)} header="Settings"><p>Adjust your settings.</p></Dialog>
  </main>
}
