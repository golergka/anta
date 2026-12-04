import { useState } from 'react'
import { Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [status, setStatus] = useState('')
  return (
    <main>
      <button>Actions</button>
      <Menu>
        <MenuItem label="Open" onSelect={() => setStatus('Project opened')} />
        <MenuItem
          label="Export"
          disabled
          onSelect={() => setStatus('Project exported')}
        />
        <MenuItem
          label="Delete"
          onSelect={() => setStatus('Project deleted')}
        />
      </Menu>
      <p role="status">{status}</p>
    </main>
  )
}
