import { useState } from 'react'
import { Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [label, setLabel] = useState('More')
  const [status, setStatus] = useState('')
  const rename = () => {
    setLabel('Rename options')
    setStatus('Renamed')
  }
  const archive = () => setStatus('Archived')
  return (
    <main>
      {label === 'More' ? (
        <button key="more">{label}</button>
      ) : (
        <button key="replacement">{label}</button>
      )}
      <Menu>
        <MenuItem label="Rename" onSelect={rename} onClick={rename} />
        <MenuItem label="Archive" onSelect={archive} onClick={archive} />
      </Menu>
      <p role="status">{status}</p>
    </main>
  )
}
