import { useState } from 'react'
export function App() {
  const [pending, setPending] = useState(false)
  const [saved, setSaved] = useState(false)
  const [records, setRecords] = useState(0)
  const save = () => {
    if (pending) return
    setPending(true)
    setTimeout(() => {
      setPending(false)
      setSaved(true)
      setRecords(1)
    }, 100)
  }
  return (
    <main>
      <h1>Profile</h1>
      <input aria-label="Display name" defaultValue="Alex Morgan" />
      <button disabled={pending} onClick={save}>
        Save
      </button>
      {saved && <p role="status">Saved: Alex Morgan</p>}
      <p>Records: {records}</p>
    </main>
  )
}
