import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button>Publish now</button>
      <button onClick={() => setOpen(true)}>Schedule publish</button>
      <p>Published</p>
      {open && (
        <div>
          <label>
            Choose date
            <input aria-label="Choose date" />
          </label>
          <button onClick={() => setOpen(false)}>Confirm schedule</button>
        </div>
      )}
    </main>
  )
}
