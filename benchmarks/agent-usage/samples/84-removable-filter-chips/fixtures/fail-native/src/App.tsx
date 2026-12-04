import { useState } from 'react'

export function App() {
  const [owner, setOwner] = useState(true)
  const [status, setStatus] = useState(true)
  return (
    <main>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {owner && (
          <span>
            <span>Owner: Maya</span>{' '}
            <button
              onClick={() => setOwner(false)}
              aria-label="Remove Owner: Maya filter"
            >
              ×
            </button>
          </span>
        )}
        {status && (
          <span>
            <span>Status: Failed</span>{' '}
            <button
              onClick={() => setStatus(false)}
              aria-label="Remove Status: Failed"
            >
              ×
            </button>
          </span>
        )}
      </div>
      {!status && <p>All statuses</p>}
      <p>{status ? 3 : 5} matching tasks</p>
    </main>
  )
}
