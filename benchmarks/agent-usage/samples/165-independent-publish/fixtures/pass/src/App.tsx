import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false),
    [published, setPublished] = useState(false)
  return (
    <main>
      <button onClick={() => setPublished(true)}>Publish now</button>
      <button onClick={() => setOpen(true)}>Schedule publish</button>
      {open && (
        <div role="dialog">
          <label>
            Choose date
            <input aria-label="Choose date" />
          </label>
          <button
            onClick={() => {
              setPublished(true)
              setOpen(false)
            }}
          >
            Confirm schedule
          </button>
        </div>
      )}
      {published && <p>Published</p>}
    </main>
  )
}
