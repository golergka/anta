import { useState } from 'react'

export function App() {
  const [expanded, setExpanded] = useState(true)
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState('Call client')
  const [draft, setDraft] = useState(saved)

  function toggle() {
    if (expanded && draft !== saved) setPending(true)
    else setExpanded(!expanded)
  }

  function close(keepDraft: boolean) {
    if (keepDraft) setSaved(draft)
    else setDraft(saved)
    setPending(false)
    setExpanded(false)
  }

  return (
    <main>
      <button type="button" aria-expanded={expanded} onClick={toggle}>
        Notes
      </button>
      {expanded && (
        <label>
          Note{' '}
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
        </label>
      )}
      {pending && (
        <div>
          <p>Save or discard your changes</p>
          <button type="button" onClick={() => close(true)}>
            Save
          </button>
          <button type="button" onClick={() => close(false)}>
            Discard
          </button>
        </div>
      )}
    </main>
  )
}
