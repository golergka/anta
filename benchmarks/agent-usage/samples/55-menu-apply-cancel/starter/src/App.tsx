import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [applied, setApplied] = useState('All')
  return (
    <main>
      <h1>Files</h1>
      <Button>Filters</Button>
      <Menu>
        <MenuItem label="All" onSelect={() => setApplied('All')} />
        <MenuItem label="Recent" onSelect={() => setApplied('Recent')} />
        <Button data-menu-close>Cancel</Button>
      </Menu>
      <output aria-label="Applied filter">{applied}</output>
    </main>
  )
}
