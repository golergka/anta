import { KeyboardEvent, useState } from 'react'

const incidents = [
  { id: 'api', title: 'API latency', status: 'Open' },
  { id: 'billing', title: 'Billing retry', status: 'Resolved' },
  { id: 'cache', title: 'Cache outage', status: 'Open' },
]
const views = ['Open', 'Resolved'] as const
type View = (typeof views)[number]

export function App() {
  const [q, setQ] = useState('')
  const [view, setView] = useState<View>('Open')
  const shown = incidents.filter(
    (i) => i.status === view && i.title.toLowerCase().includes(q.toLowerCase()),
  )

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    const current = views.indexOf(view)
    let next = current
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = (current + 1) % views.length
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = (current - 1 + views.length) % views.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = views.length - 1
    if (next !== current) {
      event.preventDefault()
      setView(views[next])
      document
        .getElementById(`incident-tab-${views[next].toLowerCase()}`)
        ?.focus()
    }
  }

  return (
    <main>
      <h1>{view} incidents</h1>
      <label>
        Search incidents
        <input
          aria-label="Search incidents"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </label>
      <div role="tablist" aria-label="Incident views">
        {views.map((tab) => (
          <button
            key={tab}
            id={`incident-tab-${tab.toLowerCase()}`}
            type="button"
            role="tab"
            aria-selected={view === tab}
            tabIndex={view === tab ? 0 : -1}
            onClick={() => setView(tab)}
            onKeyDown={handleTabKeyDown}
          >
            {tab}
          </button>
        ))}
      </div>
      <p>Existing incident list</p>
      <output aria-label="Incident count">{shown.length}</output>
      <ul aria-label={`${view} incidents`}>
        {shown.map((i) => (
          <li key={i.id}>{i.title}</li>
        ))}
      </ul>
    </main>
  )
}
