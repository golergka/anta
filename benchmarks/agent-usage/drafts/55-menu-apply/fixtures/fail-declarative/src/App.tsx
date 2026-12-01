import { useState } from 'react'
import { Button, Input, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [applied, setApplied] = useState('All')
  const [keyword, setKeyword] = useState('')
  const [menuOpen, setMenuOpen] = useState(false)

  const applyKeyword = () => {
    setApplied(`Keyword: ${keyword}`)
    setMenuOpen(false)
  }

  return <main><h1>Files</h1>
    <Button>Filters</Button>
    <Menu open={menuOpen} onStateChange={(_, { next }) => setMenuOpen(next)}>
      <MenuItem label="All" onSelect={() => { setApplied('All'); setMenuOpen(false) }} />
      <MenuItem label="Recent" onSelect={() => { setApplied('Recent'); setMenuOpen(false) }} />
      <Input
        label="Keyword"
        value={keyword}
        onValueChange={(_, { value }) => setKeyword(value)}
      />
      <Button data-menu-close onClick={applyKeyword}>Apply</Button>
    </Menu>
    <output aria-label="Applied filter">{applied}</output>
  </main>
}
