import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [compact, setCompact] = useState(false)
  const [refreshed, setRefreshed] = useState(0)
  return <main>
    <h1>Display settings</h1>
    <Button aria-haspopup="menu">Display</Button>
    <Menu>
      <MenuItem label="Compact mode" selectionIndicator="checkbox" selected={compact} onSelect={() => setCompact(value => !value)} />
      <MenuItem label="Refresh" onSelect={() => setRefreshed(n => n + 1)} />
    </Menu>
    <p>Compact mode: <output>{compact ? 'On' : 'Off'}</output></p>
    <p>Refreshes: {refreshed}</p>
  </main>
}
