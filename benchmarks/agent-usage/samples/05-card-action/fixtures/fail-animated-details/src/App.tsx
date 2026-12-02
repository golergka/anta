import { useState } from 'react'
import './details.css'

export function App() {
  const [open, setOpen] = useState(false)

  return (
    <section style={{ width: 360 }}>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <h1>Request volume</h1>
        <button
          type="button"
          aria-label="Toggle details"
          onClick={() => setOpen(!open)}
        >
          ⋯
        </button>
      </div>
      <p>Requests per second</p>
      <div className={open ? 'details open' : 'details'}>Peak: 4.18k</div>
    </section>
  )
}
