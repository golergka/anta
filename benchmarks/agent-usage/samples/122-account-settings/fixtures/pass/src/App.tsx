import { useState } from 'react'

export function App() {
  const [account, setAccount] = useState<'alice' | 'bob'>('alice')
  const [settings, setSettings] = useState({
    alice: { theme: 'light', email: true },
    bob: { theme: 'dark', email: false },
  })
  const current = settings[account]
  function update(patch: Partial<typeof current>) {
    setSettings((previous) => ({
      ...previous,
      [account]: { ...previous[account], ...patch },
    }))
  }
  return (
    <main>
      <select
        aria-label="Account"
        value={account}
        onChange={(event) => setAccount(event.target.value as typeof account)}
      >
        <option value="alice">Alice</option>
        <option value="bob">Bob</option>
      </select>
      <select
        aria-label="Theme"
        value={current.theme}
        onChange={(event) => update({ theme: event.target.value })}
      >
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
      <input
        aria-label="Email notifications"
        type="checkbox"
        checked={current.email}
        onChange={(event) => update({ email: event.target.checked })}
      />
    </main>
  )
}
