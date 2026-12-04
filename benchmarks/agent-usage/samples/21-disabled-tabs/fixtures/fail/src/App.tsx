import { useState } from 'react'
export function App() {
  const [view, setView] = useState('profile')
  return (
    <main>
      <h1>Settings</h1>
      <div role="tablist" aria-label="Settings view">
        <button
          role="tab"
          aria-selected={view === 'profile'}
          onClick={() => setView('profile')}
        >
          Profile
        </button>
        <button
          role="tab"
          aria-selected={view === 'notifications'}
          onClick={() => setView('notifications')}
        >
          Notifications
        </button>
        <button
          role="tab"
          aria-selected={view === 'billing'}
          onClick={() => setView('billing')}
        >
          Billing
        </button>
      </div>
      <h2>{view}</h2>
    </main>
  )
}
