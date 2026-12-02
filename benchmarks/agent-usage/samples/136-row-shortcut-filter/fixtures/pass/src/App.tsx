import { useState } from 'react'

export function App() {
  const [open, setOpen] = useState(false)
  const [help, setHelp] = useState(false)
  return (
    <main
      onKeyDown={(event) => {
        if (
          event.key.toLowerCase() === 'h' &&
          !(event.target instanceof HTMLInputElement)
        ) {
          setOpen(true)
        }
      }}
    >
      <input aria-label="Document filter" />
      <button
        aria-label="Open history"
        onClick={() => setOpen(true)}
        onFocus={() => setHelp(true)}
        onMouseEnter={() => setHelp(true)}
      >
        ◷
      </button>
      {help && <span>View document history</span>}
      {open && <p>History opened</p>}
    </main>
  )
}
