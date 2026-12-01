import { useState } from 'react'
import { Tabs, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const rows = [
  ['Jan', 'Small business', '184', '$22,080'],
  ['Jan', 'Enterprise', '31', '$37,200'],
  ['Feb', 'Small business', '203', '$24,360'],
  ['Feb', 'Enterprise', '34', '$40,800'],
  ['Mar', 'Small business', '216', '$25,920'],
]

export function App() {
  const [panel, setPanel] = useState('results')

  return (
    <main style={{ maxWidth: 640, margin: '24px auto', paddingInline: 16 }}>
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
        <section aria-label="Query results">
          <header aria-label="Query result summary">
            <h1>Results</h1>
            <p>{rows.length} rows returned · Just now</p>
          </header>
          <table>
            <thead>
              <tr>
                {['Month', 'Segment', 'Customers', 'Revenue'].map(heading => (
                  <th key={heading} scope="col">{heading}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(row => (
                <tr key={row[0] + row[1]}>
                  {row.map((value, column) => <td key={column}>{value}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </main>
  )
}
