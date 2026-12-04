import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [query, setQuery] = useState('')
  return (
    <aside>
      <Input
        type="search"
        label="Search"
        placeholder="Search your feed"
        clearable
        value={query}
        onInput={(event) => setQuery(event.currentTarget.value)}
      />
    </aside>
  )
}
