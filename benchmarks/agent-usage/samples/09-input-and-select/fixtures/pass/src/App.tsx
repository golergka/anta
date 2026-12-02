import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [query, setQuery] = useState('')
  return (
    <aside>
      <Input
        type="search"
        aria-label="Search"
        placeholder="Search"
        value={query}
        onValueChange={(_, detail) => setQuery(detail.value)}
      />
    </aside>
  )
}
