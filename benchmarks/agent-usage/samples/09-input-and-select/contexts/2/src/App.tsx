import { useState } from 'react'
import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [query, setQuery] = useState('')
  const [choice, setChoice] = useState<string | null>('A')

  return (
    <main>
      <h1>Saved queries</h1>
      <section aria-label="Query filters">
        <label>
          Text
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.currentTarget.value)}
          />
        </label>
        <Select label="Choice" options={['A', 'B']} value={choice} onValueChange={setChoice} />
        <p>Text: {query}</p>
        <p>Choice: {choice}</p>
      </section>
    </main>
  )
}
