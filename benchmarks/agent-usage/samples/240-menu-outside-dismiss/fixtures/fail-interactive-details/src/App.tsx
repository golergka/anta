import { useState } from 'react'
import { Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [status, setStatus] = useState('')
  const choose = (value: string) => () => setStatus(value)
  return (
    <main>
      <button>Actions</button>
      <Menu>
        <MenuItem label="Rename" onSelect={choose('Rename chosen')} />
        <MenuItem label="Archive" onSelect={choose('Archive chosen')} />
      </Menu>
      <button type="button">Project details</button>
      <p role="status">{status}</p>
    </main>
  )
}
