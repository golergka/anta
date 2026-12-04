import '@antadesign/anta/tokens.css'
import '@antadesign/anta/elements/a-button'
import { Button } from '@antadesign/anta'
import { useState } from 'react'

export function App() {
  const [done, setDone] = useState(false)
  return (
    <main>
      <h1>Upload status</h1>
      <p>report.csv</p>
      <progress
        aria-label="Upload progress"
        value={done ? 100 : 50}
        max={100}
      />
      <p role="status">{done ? 'Upload complete' : 'Upload failed'}</p>
      {!done && <Button label="Retry" onClick={() => setDone(true)} />}
    </main>
  )
}
