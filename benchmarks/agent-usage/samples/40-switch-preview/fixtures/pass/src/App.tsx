import { useState } from 'react'
import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [alerts, setAlerts] = useState(false)
  return (
    <main>
      <h1>Notifications</h1>
      <Switch
        label="Sounds"
        defaultChecked
        onValueChange={(_, { checked }) => console.log(checked)}
      />
      <Switch
        label="Email alerts"
        checked={alerts}
        onStateChange={(_, { next }) => setAlerts(next)}
      />
      <p>
        Alert preview: <output>{alerts ? 'Enabled' : 'Disabled'}</output>
      </p>
    </main>
  )
}
