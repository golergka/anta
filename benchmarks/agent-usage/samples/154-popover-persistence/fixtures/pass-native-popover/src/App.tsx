import { useState } from 'react'
import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [email, setEmail] = useState(false)
  const [push, setPush] = useState(false)
  return (
    <main style={{ minHeight: '100vh', padding: 40 }}>
      <button popoverTarget="preferences">Notification preferences</button>
      <div id="preferences" popover="auto">
        <Switch
          label="Email"
          checked={email}
          onStateChange={(_, { next }) => setEmail(next)}
        />
        <Switch
          label="Push"
          checked={push}
          onStateChange={(_, { next }) => setPush(next)}
        />
      </div>
    </main>
  )
}
