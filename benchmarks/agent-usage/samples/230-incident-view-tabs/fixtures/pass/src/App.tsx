import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
const incidents = [
  { title: 'API latency', status: 'Open' },
  { title: 'Billing retry', status: 'Resolved' },
  { title: 'Cache outage', status: 'Open' },
]
export function App() {
  const [q, setQ] = useState('')
  const [view, setView] = useState('Open')
  const shown = incidents.filter(
    (i) => i.status === view && i.title.toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <main>
      <h1>Incidents</h1>
      <Tabs
        label="Incident view"
        value={view}
        options={[
          { value: 'Open', label: 'Open' },
          { value: 'Resolved', label: 'Resolved' },
        ]}
        onStateChange={(_e, { next }) => setView(next)}
      />
      <label>
        Search incidents
        <input
          aria-label="Search incidents"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <h2>{view} incidents</h2>
      <output aria-label="Incident count">{shown.length}</output>
      <ul>
        {shown.map((i) => (
          <li key={i.title}>{i.title}</li>
        ))}
      </ul>
    </main>
  )
}
