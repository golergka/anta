import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button
        aria-label="Copy link"
        onFocus={() => setOpen(true)}
        onMouseEnter={() => setOpen(true)}
        onKeyDown={(event) => {
          if (event.key === 'Escape') setOpen(false)
        }}
      >
        ⧉
      </button>
      {open && <span role="tooltip">Copies the share link</span>}
    </main>
  )
}
