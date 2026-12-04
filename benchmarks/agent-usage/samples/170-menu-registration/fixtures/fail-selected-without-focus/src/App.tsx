import { useState } from 'react'
import { Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [status, setStatus] = useState('')
  const choose = (value: string) => () => setStatus(value)
  return (
    <main>
      <h1>Project actions</h1>
      <button>Actions</button>
      <Menu
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            event.stopPropagation()
            document.querySelector('a-menu-item')?.focus()
          }
        }}
      >
        <MenuItem
          label="Rename"
          onSelect={choose('Rename chosen')}
          onClick={choose('Rename chosen')}
        />
        <MenuItem
          label="Duplicate"
          aria-selected="true"
          onSelect={choose('Duplicate chosen')}
          onClick={choose('Duplicate chosen')}
        />
        <MenuItem
          label="Archive"
          onSelect={choose('Archive chosen')}
          onClick={choose('Archive chosen')}
        />
      </Menu>
      <p role="status">{status}</p>
    </main>
  )
}
