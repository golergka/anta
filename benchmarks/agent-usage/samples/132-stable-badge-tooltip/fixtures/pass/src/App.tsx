import { useState } from 'react'
export function App() {
  const [o, setO] = useState(false)
  return (
    <main>
      <button onFocus={() => setO(true)} onMouseEnter={() => setO(true)}>
        Synced
      </button>
      {o && <span role="tooltip">Synced from main branch</span>}
      <p>Last sync: 2 minutes ago</p>
    </main>
  )
}
