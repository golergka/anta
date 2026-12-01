import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [archived, setArchived] = useState(false)
  const [sort, setSort] = useState('Recent')
  return <main>
    <h1>Documents</h1>
    <Button>View</Button>
    <Menu>
      <MenuItem label="Show archived" selectionIndicator="checkbox" selected={archived} data-menu-open onSelect={() => setArchived(value => !value)} />
      <MenuItem label="Sort by name" onSelect={() => setSort('Name')} />
    </Menu>
    <p>Archived: <output aria-label="Archive status">{archived ? 'Shown' : 'Hidden'}</output></p>
    <p>Sort: {sort}</p>
  </main>
}
