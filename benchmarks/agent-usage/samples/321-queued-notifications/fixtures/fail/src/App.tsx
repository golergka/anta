import { useState } from 'react'
import '@antadesign/anta/bundle.css'
export function App() {
  const [show, setShow] = useState(false)
  return (
    <main>
      <button onClick={() => setShow(true)}>Save form</button>
      {show && (
        <div role="status">
          <strong>Profile saved</strong>
          <strong>Audit queued</strong>
          <button onClick={() => setShow(false)}>Dismiss profile</button>
          <button onClick={() => setShow(false)}>Dismiss audit</button>
        </div>
      )}
    </main>
  )
}
