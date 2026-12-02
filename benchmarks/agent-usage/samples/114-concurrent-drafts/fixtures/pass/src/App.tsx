import { useState } from 'react'
export function App() {
  const [rows, setRows] = useState({ team: 'Atlas', region: 'East' })
  const [drafts, setDrafts] = useState({ team: 'Atlas', region: 'East' })
  const [editing, setEditing] = useState<string[]>([])
  const edit = (key: string) =>
    setEditing((items) => (items.includes(key) ? items : [...items, key]))
  const commit = (key: 'team' | 'region') => {
    setRows((value) => ({ ...value, [key]: drafts[key] }))
    setEditing((items) => items.filter((item) => item !== key))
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
              value={drafts[key]}
              onChange={(event) =>
                setDrafts((value) => ({ ...value, [key]: event.target.value }))
              }
              onKeyDown={(event) => event.key === 'Enter' && commit(key)}
            />
          ) : (
            <button onClick={() => edit(key)}>
              Edit {key === 'team' ? 'team name' : 'region'}
            </button>
          )}
        </section>
      ))}
    </main>
  )
}
