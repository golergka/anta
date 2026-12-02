import { useState } from 'react'
export function App() {
  const [saved, setSaved] = useState(false)
  const [records, setRecords] = useState(0)
  const save = () =>
    setTimeout(() => {
      setSaved(true)
      setRecords((value) => value + 1)
    }, 100)
  return (
    <main>
      <h1>Profile</h1>
      <input aria-label="Display name" defaultValue="Alex Morgan" />
      <button onClick={save}>Save</button>
      {saved && <p role="status">Saved: Alex Morgan</p>}
      <p>Records: {records}</p>
    </main>
  )
}
