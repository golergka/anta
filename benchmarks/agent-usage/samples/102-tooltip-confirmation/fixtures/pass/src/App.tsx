import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false),
    [exists, setExists] = useState(true)
  return (
    <main>
      {exists && (
        <>
          <p>Draft: Q4 plan</p>
          <button onClick={() => setOpen(true)}>Delete draft</button>
        </>
      )}
      {open && (
        <div role="dialog" aria-label="Delete draft">
          <p>This action cannot be undone.</p>
          <button onClick={() => setOpen(false)}>Cancel</button>
          <button
            onClick={() => {
              setExists(false)
              setOpen(false)
            }}
          >
            Delete draft
          </button>
        </div>
      )}
    </main>
  )
}
