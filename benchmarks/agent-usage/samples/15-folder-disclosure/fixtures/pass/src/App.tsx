import { useState } from 'react'
import { Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const files = {
  'README.md': 'Analytics workspace',
  'revenue.sql': 'Monthly revenue query',
  'customers.sql': 'Active customers query',
}

export function App() {
  const [file, setFile] = useState<keyof typeof files>('README.md')
  return (
    <main style={{ display: 'grid', gridTemplateColumns: '14rem 1fr' }}>
      <aside aria-label="Project files">
        <Expander title="Queries" priority="tertiary" defaultOpen>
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
        </Expander>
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
