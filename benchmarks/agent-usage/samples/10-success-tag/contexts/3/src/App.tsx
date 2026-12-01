import { useState } from 'react'
import { Tabs, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const result = { rows: 5, status: 'positive' }

export function App() {
  const [panel, setPanel] = useState('results')

  return (
    <main>
      <Tabs
        priority="tertiary"
        value={panel}
        label="Output panel"
        onStateChange={(_, { next }) => setPanel(next ?? 'results')}
        options={[
          { value: 'problems', label: 'Problems' },
          { value: 'results', label: 'Query results' },
        ]}
      />
      {panel === 'problems' ? (
        <section aria-label="Workspace problems">
          <h1>Workspace problems</h1>
          <Tag label="3 issues" tone="warning" />
        </section>
      ) : (
        <section aria-label="Query result summary" data-result-status={result.status}>
          <h1>Results</h1>
          <p>{result.rows} rows returned · Just now</p>
        </section>
      )}
    </main>
  )
}
