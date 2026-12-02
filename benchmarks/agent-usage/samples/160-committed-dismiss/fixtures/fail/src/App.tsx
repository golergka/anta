import { useState } from 'react'
export function App() {
  const [shown, setShown] = useState(true)
  return (
    <main>
      {shown && (
        <div>
          <p>Draft saved locally</p>
          <button onClick={() => setShown(false)}>Dismiss</button>
        </div>
      )}
      <label>
        Workspace name
        <input aria-label="Workspace name" />
      </label>
      <button>Save preferences</button>
    </main>
  )
}
