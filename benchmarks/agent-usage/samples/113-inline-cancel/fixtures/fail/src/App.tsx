import { useState } from 'react'
export function App() {
  const [editing, setEditing] = useState(false)
  const [name] = useState('Alex Morgan')
  const [draft, setDraft] = useState(name)
  return (
    <main>
      <h1>Profile</h1>
      {editing ? (
        <input
          aria-label="Display name"
          autoFocus
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setEditing(false)
          }}
        />
      ) : (
        <p>Display name: {name}</p>
      )}
      <button
        onClick={() => {
          setDraft(name)
          setEditing(true)
        }}
      >
        Edit
      </button>
    </main>
  )
}
