import { useState } from 'react'
import { Select, SelectFaceted } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const teams = [
  { value: 'alpha', label: 'Alpha' },
  { value: 'beta', label: 'Beta' },
]
const prefix = (option: { label?: string }, query: string) =>
  String(option.label).toLowerCase().startsWith(query.toLowerCase())

export function App() {
  const [team, setTeam] = useState<string | null>(null)
  const [filters, setFilters] = useState<Record<string, unknown>>({})
  return (
    <main>
      <h1>Team reports</h1>
      <Select
        label="Team"
        options={teams}
        value={team}
        onValueChange={setTeam}
        filter={prefix}
      />
      <SelectFaceted
        label="Filters"
        facets={[
          {
            key: 'team',
            kind: 'single',
            label: 'Team',
            options: teams,
            filter: prefix,
          },
        ]}
        searchable
        value={filters}
        onValueChange={setFilters}
      />
      <output aria-label="Active filters">{JSON.stringify(filters)}</output>
    </main>
  )
}
