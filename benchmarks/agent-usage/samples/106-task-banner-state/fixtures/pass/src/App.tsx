import { useState } from 'react'
export function App() {
  const [ok, setOk] = useState(false),
    [show, setShow] = useState(true)
  return (
    <main>
      <ol>
        <li>Build docs</li>
        <li>Run tests</li>
      </ol>
      {show && (
        <div role="status">
          <span>{ok ? 'Build docs passed' : 'Build docs failed'}</span>
          {!ok && <button onClick={() => setOk(true)}>Retry build</button>}
          <button onClick={() => setShow(false)}>Dismiss</button>
        </div>
      )}
    </main>
  )
}
