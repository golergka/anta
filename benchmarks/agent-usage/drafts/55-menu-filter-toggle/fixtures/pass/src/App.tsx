import { useState } from 'react'
import { Button, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [archived, setArchived] = useState(false)
  const [starred, setStarred] = useState(false)
  const [refreshes, setRefreshes] = useState(0)
  const active = [archived && 'Archived', starred && 'Starred'].filter(Boolean).join(', ')
  return <main><h1>Files</h1>
    <Button>Actions</Button>
    <Menu><MenuItem label="Refresh" onSelect={() => setRefreshes(value => value + 1)} />
      <MenuItem label="Show archived" selectionIndicator="checkbox" selected={archived} data-menu-open onSelect={() => setArchived(!archived)} />
      <MenuItem label="Show starred" selectionIndicator="checkbox" selected={starred} data-menu-open onSelect={() => setStarred(!starred)} />
    </Menu>
    <p>Refreshes: {refreshes}</p>
    <output aria-label="Active filters">{active || 'None'}</output>
  </main>
}
