import { useState } from 'react'
export function App() {
  const [rows, setRows] = useState({ team: 'Atlas', region: 'East' })
  const [draft, setDraft] = useState('')
  const [editing, setEditing] = useState<string[]>([])
  const edit = (key: string, value: string) => {
    setDraft(value)
    setEditing((items) => (items.includes(key) ? items : [...items, key]))
  }
  const commit = () => {
    setRows({ team: draft, region: draft })
    setEditing([])
  }
  return (
    <main>
      <h1>Profiles</h1>
      {(['team', 'region'] as const).map((key) => (
        <section key={key}>
          <p>
            {key === 'team' ? 'Team name' : 'Region'}: {rows[key]}
          </p>
          {editing.includes(key) ? (
            <input
              aria-label={key === 'team' ? 'Team name' : 'Region'}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && commit()}
            />
          ) : (
            <button onClick={() => edit(key, rows[key])}>
              Edit {key === 'team' ? 'team name' : 'region'}
            </button>
          )}
        </section>
      ))}
    </main>
  )
}
