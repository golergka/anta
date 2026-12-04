import { useState } from 'react'
import { Button, Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('Taylor')
  const [draft, setDraft] = useState(name)
  const [saved, setSaved] = useState(false)

  return (
    <main>
      <p>Current name: {name}</p>
      <Button
        label="Edit settings"
        onClick={() => {
          setDraft(name)
          setOpen(true)
        }}
      />
      <Dialog
        open={open}
        header="Edit settings"
        onStateChange={(_event, detail) => setOpen(detail.next)}
        footer={
          <>
            <Button label="Cancel" onClick={() => setOpen(false)} />
            <Button
              label="Save"
              onClick={() => {
                setName(draft)
                setSaved(true)
                setOpen(false)
              }}
            />
          </>
        }
      >
        <label>
          Display name{' '}
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
      </Dialog>
      {saved && <p role="status">Settings saved</p>}
    </main>
  )
}
