import { useState } from 'react'
import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

type Choice = 'A' | 'B'
type Filters = { query: string; choice: Choice | null }

const choices: Choice[] = ['A', 'B']
const savedQueries: { name: string; choice: Choice }[] = [
  { name: 'Daily revenue', choice: 'A' },
  { name: 'Weekly traffic', choice: 'B' },
]

export function App() {
  const [filters, setFilters] = useState<Filters>({ query: '', choice: 'A' })

  function updateFilter<Key extends keyof Filters>(key: Key) {
    return (value: Filters[Key]) => setFilters(current => ({ ...current, [key]: value }))
  }

  const query = String(filters.query)
  const results = savedQueries.filter(item =>
    item.choice === filters.choice && item.name.toLowerCase().includes(query.toLowerCase()),
  )

  return (
    <main>
      <h1>Saved queries</h1>
      <section aria-label="Query filters">
        <label>
          Text
          <input
            type="search"
            value={query}
            onChange={event => updateFilter('query')(event.currentTarget.value)}
          />
        </label>
        <Select label="Choice" options={choices} value={filters.choice} onValueChange={updateFilter('choice')} />
        <p>Text: {query}</p>
        <p>Choice: {filters.choice}</p>
      </section>
      <table aria-label="Matching queries">
        <thead><tr><th>Query</th></tr></thead>
        <tbody>{results.map(item => <tr key={item.name}><td>{item.name}</td></tr>)}</tbody>
      </table>
    </main>
  )
}
