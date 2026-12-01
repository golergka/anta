import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [message, setMessage] = useState('No action yet')
  return <main>
    <h1>Report actions</h1>
    <Button>Actions</Button>
    <Menu>
      <MenuItem label="Preview" kbd="Alt+P" onSelect={() => setMessage('Preview opened')} />
    </Menu>
    <output aria-label="Last action">{message}</output>
  </main>
}
