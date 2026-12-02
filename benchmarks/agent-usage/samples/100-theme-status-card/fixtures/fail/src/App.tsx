import { useState } from 'react'

export function App() {
  const [dark, setDark] = useState(false)
  return (
    <main>
      <button onClick={() => setDark(!dark)}>
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
      <div
        style={{
          background: dark ? '#222' : '#fff',
          color: dark ? '#fff' : '#111',
          padding: 20,
        }}
      >
        <h2>Production</h2>
        <p style={{ color: dark ? '#536453' : '#176b2a' }}>Healthy</p>
      </div>
    </main>
  )
}
