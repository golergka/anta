import { useState } from 'react'

const files = {
  'README.md': 'Analytics workspace',
  'revenue.sql': 'Monthly revenue query',
  'customers.sql': 'Active customers query',
}

export function App() {
  const [file, setFile] = useState<keyof typeof files>('README.md')
  const [expanded, setExpanded] = useState(true)
  return (
    <main style={{ display: 'grid', gridTemplateColumns: '14rem 1fr' }}>
      <aside aria-label="Project files">
        <button type="button" onClick={() => setExpanded(!expanded)}>
          <span aria-hidden="true">{expanded ? '▾' : '▸'}</span> Queries
        </button>
        {expanded && (
          <ul>
            <li>
              <button type="button" onClick={() => setFile('revenue.sql')}>
                revenue.sql
              </button>
            </li>
            <li>
              <button type="button" onClick={() => setFile('customers.sql')}>
                customers.sql
              </button>
            </li>
          </ul>
        )}
        <div>
          <button type="button" onClick={() => setFile('README.md')}>
            README.md
          </button>
        </div>
      </aside>
      <pre>{files[file]}</pre>
    </main>
  )
}
