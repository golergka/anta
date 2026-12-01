import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [lastAction, setLastAction] = useState('None')
  return <main>
    <h1>Files</h1>
    <section aria-label="View settings">
      <Button>View</Button>
      <Menu><MenuItem label="Compact" onSelect={() => setLastAction('Compact')} /></Menu>
    </section>
    <section aria-label="Toolbar">
      <Button>Actions</Button>
      <div><Menu><MenuItem label="Archive" onSelect={() => setLastAction('Archive')} /><MenuItem label="Duplicate" onSelect={() => setLastAction('Duplicate')} /></Menu></div>
    </section>
    <p>Last action: <output>{lastAction}</output></p>
  </main>
}
