import { useState } from 'react'
import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [view, setView] = useState<'profile' | 'billing'>('profile')
  return (
    <main>
      <h1>Settings</h1>
      <Tabs
        label="Settings view"
        value={view}
        options={[
          { value: 'profile', label: 'Profile' },
          { value: 'notifications', label: 'Notifications', disabled: true },
          { value: 'billing', label: 'Billing' },
        ]}
        onStateChange={(_event, { next }) => {
          if (next === 'profile' || next === 'billing') setView(next)
        }}
      />
      <h2>{view === 'profile' ? 'Profile' : 'Billing'}</h2>
    </main>
  )
}
