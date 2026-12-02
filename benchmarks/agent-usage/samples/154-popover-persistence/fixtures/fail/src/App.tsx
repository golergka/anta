import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(false)
  const [push, setPush] = useState(false)
  return (
    <main>
      <button
        onClick={() => {
          setOpen(true)
          setEmail(false)
          setPush(false)
        }}
      >
        Notification preferences
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Notification preferences"
          onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        >
          <label>
            <input
              type="checkbox"
              aria-label="Email"
              checked={email}
              onChange={(event) => setEmail(event.target.checked)}
            />
            Email
          </label>
          <label>
            <input
              type="checkbox"
              aria-label="Push"
              checked={push}
              onChange={(event) => setPush(event.target.checked)}
            />
            Push
          </label>
          <button onClick={() => setOpen(false)}>Close</button>
        </div>
      )}
      <button aria-label="Outside">Outside</button>
    </main>
  )
}
