import { useState } from 'react'

export function App() {
  const [closed, setClosed] = useState(false)
  return closed ? null : (
    <div role="status">
      <span>Example notice</span>
      <button type="button" onClick={() => setClosed(true)}>
        Dismiss
      </button>
    </div>
  )
}
