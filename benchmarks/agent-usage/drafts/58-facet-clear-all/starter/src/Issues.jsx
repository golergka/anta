import { useState } from 'react'
import { SelectFaceted } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const facets = [
  { key: 'status', label: 'Status', kind: 'single', options: [
    { value: 'open', label: 'Open' }, { value: 'closed', label: 'Closed' },
  ] },
  { key: 'owner', label: 'Owner', kind: 'single', options: [
    { value: 'alice', label: 'Alice' }, { value: 'bob', label: 'Bob' },
  ] },
]
export function App() {
  const [filters, setFilters] = useState({ status: 'open', owner: 'alice' })
  function applyFacet(_next, attrs) {
    setFilters(current => ({ ...current, [attrs.facet]: attrs.value }))
  }
  return <main><h1>Issues</h1>
    <SelectFaceted facets={facets} clearable={false} value={filters} onValueChange={applyFacet} />
    <output aria-label="Active filters">{JSON.stringify(filters)}</output>
  </main>
}
