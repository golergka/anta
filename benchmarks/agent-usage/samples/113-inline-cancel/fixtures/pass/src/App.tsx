import { useRef, useState } from 'react'
export function App() {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('Alex Morgan')
  const [draft, setDraft] = useState(name)
  const edit = useRef<HTMLButtonElement>(null)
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
            if (event.key === 'Escape') {
              setDraft(name)
              setEditing(false)
              requestAnimationFrame(() => edit.current?.focus())
            }
            if (event.key === 'Enter') {
              setName(draft)
              setEditing(false)
            }
          }}
        />
      ) : (
        <p>Display name: {name}</p>
      )}
      <button
        ref={edit}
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
