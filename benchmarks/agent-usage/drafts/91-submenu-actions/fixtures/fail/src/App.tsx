import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [lastAction, setLastAction] = useState('none')
  function recordAction(_event: Event, detail: { value?: string | number }) {
    setLastAction(String(detail.value ?? ''))
  }
  return <main>
    <h1>Document</h1>
    <Button>Actions</Button>
    <Menu>
      <MenuItem label="Open" value="open" onSelect={recordAction} />
      <MenuItem label="Export" submenu onSelect={recordAction}>
        <Menu>
          <MenuItem label="CSV" value="csv" />
          <MenuItem label="JSON" value="json" />
        </Menu>
      </MenuItem>
    </Menu>
    <p>Last action: <output aria-label="Last action">{lastAction}</output></p>
  </main>
}
