import { useState } from 'react'
import { Dialog } from '@antadesign/anta'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(false)
  return (
    <main>
      <button onClick={() => setOpen(true)}>Delete draft</button>
      {open && (
        <Dialog
          open
          onStateChange={(_, detail) => !detail.next && setOpen(false)}
        >
          <h2>Delete draft?</h2>
          <button autoFocus onClick={() => setOpen(false)}>
            Cancel
          </button>
        </Dialog>
      )}
    </main>
  )
}
