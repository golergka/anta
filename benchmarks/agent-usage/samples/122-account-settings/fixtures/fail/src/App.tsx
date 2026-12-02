import { useState } from 'react'
export function App() {
  const [a, setA] = useState('alice'),
    [t, setT] = useState('light')
  return (
    <main>
      <select
        aria-label="Account"
        value={a}
        onChange={(e) => setA(e.target.value)}
      >
        <option value="alice">Alice</option>
        <option value="bob">Bob</option>
      </select>
      <select
        aria-label="Theme"
        value={t}
        onChange={(e) => setT(e.target.value)}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <input aria-label="Email notifications" type="checkbox" />
    </main>
  )
}
