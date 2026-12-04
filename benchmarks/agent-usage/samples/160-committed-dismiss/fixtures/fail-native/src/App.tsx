import { useState } from 'react'
export function App() {
  const [pending, setPending] = useState(false),
    [saved, setSaved] = useState(false)
  return (
    <main>
      {!saved && (
        <div role="status">
          <p>Draft saved locally</p>
          <button onClick={() => setPending(true)}>Dismiss</button>
        </div>
      )}
      <label>
        Workspace name
        <input aria-label="Workspace name" />
      </label>
      <button onClick={() => setSaved(pending)}>Save preferences</button>
    </main>
  )
}
