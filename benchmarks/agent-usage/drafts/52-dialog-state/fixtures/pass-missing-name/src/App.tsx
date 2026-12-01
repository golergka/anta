import { useState } from 'react'
import { Button, Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [settingsOpen, setSettingsOpen] = useState(false)
  return <main><h1>Settings</h1>
    <p role="status" aria-live="polite">Settings dialog: {settingsOpen ? 'open' : 'closed'}</p>
    <Button data-dialog-open="settings" onClick={() => setSettingsOpen(true)}>Open settings</Button>
    <Dialog open={settingsOpen} onStateChange={(_, { next }) => setSettingsOpen(next)} header="Settings"><p>Adjust your settings.</p></Dialog>
  </main>
}
