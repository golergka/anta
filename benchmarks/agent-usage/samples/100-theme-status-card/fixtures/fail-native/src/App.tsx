import { useState } from 'react'
export function App() {
  const [d, setD] = useState(false)
  return (
    <main>
      <button onClick={() => setD(!d)}>{d ? 'Light mode' : 'Dark mode'}</button>
      <div
        style={{
          background: d ? '#222' : '#fff',
          color: d ? '#fff' : '#111',
          padding: 20,
        }}
      >
        <h2>Production</h2>
        <p style={{ color: d ? '#8fda9d' : '#176b2a' }}>Healthy</p>
      </div>
    </main>
  )
}
