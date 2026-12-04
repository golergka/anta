import { useState } from 'react'
import { Button, Input, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [applied, setApplied] = useState('All')
  const [draft, setDraft] = useState('')
  const [open, setOpen] = useState(false)
  return (
    <main>
      <h1>Files</h1>
      <Button>Filters</Button>
      <Menu open={open} onStateChange={(_, { next }) => setOpen(next)}>
        <MenuItem label="All" onSelect={() => setApplied('All')} />
        <MenuItem label="Recent" onSelect={() => setApplied('Recent')} />
        <Input
          label="Keyword"
          value={draft}
          onValueChange={(_, { value }) => setDraft(value)}
        />
        <Button
          onClick={() => {
            setApplied(`Keyword: ${draft}`)
            setOpen(false)
          }}
        >
          Apply
        </Button>
        <Button data-menu-close>Cancel</Button>
      </Menu>
      <output aria-label="Applied filter">{applied}</output>
    </main>
  )
}
