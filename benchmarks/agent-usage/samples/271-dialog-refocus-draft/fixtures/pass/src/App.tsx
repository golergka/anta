import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [open, setOpen] = useState(false)
  const [name] = useState('Workspace')
  const [draft, setDraft] = useState(name)
  const trigger = useRef<HTMLButtonElement>(null)
  const field = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (open) field.current?.focus()
    else trigger.current?.focus()
  }, [open])
  const show = () => {
    setDraft(name)
    setOpen(true)
  }
  return (
    <main>
      <button ref={trigger} onClick={show}>
        Edit workspace
      </button>
      <p>Workspace: {name}</p>
      <Dialog
        open={open}
        onStateChange={(_, detail) => !detail.next && setOpen(false)}
      >
        <h2>Edit workspace</h2>
        <label htmlFor="workspace-name">Name</label>
        <input
          ref={field}
          id="workspace-name"
          value={draft}
          onChange={(event) => setDraft(event.currentTarget.value)}
        />
        <button onClick={() => setOpen(false)}>Cancel</button>
      </Dialog>
    </main>
  )
}
