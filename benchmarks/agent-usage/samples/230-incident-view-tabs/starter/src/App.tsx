import { useState } from 'react'
const incidents = [
  { id: 'api', title: 'API latency', status: 'Open' },
  { id: 'billing', title: 'Billing retry', status: 'Resolved' },
  { id: 'cache', title: 'Cache outage', status: 'Open' },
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
      <label>
        Search incidents
        <input
          aria-label="Search incidents"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <p>Existing incident list</p>
      <output aria-label="Incident count">{shown.length}</output>
      <ul>
        {shown.map((i) => (
          <li key={i.id}>{i.title}</li>
        ))}
      </ul>
      <button onClick={() => setView(view === 'Open' ? 'Resolved' : 'Open')}>
        Existing view toggle
      </button>
    </main>
  )
}
