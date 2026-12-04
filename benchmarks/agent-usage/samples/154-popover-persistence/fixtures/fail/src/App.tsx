import { useState } from 'react'
import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(false)
  const [push, setPush] = useState(false)
  return (
    <main
      style={{ position: 'fixed', inset: 0, padding: 40 }}
      onClick={() => setOpen(false)}
    >
      <button
        onClick={(event) => {
          event.stopPropagation()
          setEmail(false)
          setPush(false)
          setOpen(true)
        }}
      >
        Notification preferences
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Notification preferences"
          onClick={(event) => event.stopPropagation()}
          onKeyDown={(event) => event.key === 'Escape' && setOpen(false)}
        >
          <Switch
            label="Email"
            checked={email}
            onStateChange={(_, { next }) => setEmail(next)}
          />
          <Switch
            label="Push"
            checked={push}
            onStateChange={(_, { next }) => setPush(next)}
          />
        </div>
      )}
    </main>
  )
}
