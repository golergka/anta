import { useState } from 'react'
import { Button, Input, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [applied, setApplied] = useState('All')
  const [keyword, setKeyword] = useState('')
  return (
    <main>
      <h1>Files</h1>
      <Button>Filters</Button>
      <Menu>
        <MenuItem label="All" onSelect={() => setApplied('All')} />
        <MenuItem label="Recent" onSelect={() => setApplied('Recent')} />
        <Input
          label="Keyword"
          value={keyword}
          onValueChange={(_, { value }) => setKeyword(value)}
        />
        <Button
          data-menu-close
          onClick={() => setApplied(`Keyword: ${keyword}`)}
        >
          Apply
        </Button>
        <Button data-menu-close>Cancel</Button>
      </Menu>
      <output aria-label="Applied filter">{applied}</output>
    </main>
  )
}
