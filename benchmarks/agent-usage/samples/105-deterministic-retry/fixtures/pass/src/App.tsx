import { useState } from 'react'
export function App() {
  const [s, setS] = useState('idle')
  const run = () => {
    setS('loading')
    setTimeout(() => setS('failed'), 50)
  }
  return (
    <main>
      <button disabled={s === 'loading'} onClick={run}>
        Load activity
      </button>
      {s === 'loading' && <div role="status">Loading activity</div>}
      {s === 'failed' && (
        <>
          <p>Activity failed</p>
          <button onClick={() => setS('loaded')}>Retry</button>
        </>
      )}
      {s === 'loaded' && <p>Activity loaded</p>}
    </main>
  )
}
