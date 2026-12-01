import { useState } from 'react'
import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [alerts, setAlerts] = useState(false)
  function savePreference(name: string, checked: boolean) { localStorage.setItem(name, String(checked)) }
  return <main>
    <h1>Notifications</h1>
    <Switch label="Sounds" defaultChecked onValueChange={(_, { checked }) => savePreference('sounds', checked)} />
    <Switch label="Desktop alerts" onValueChange={(_, { checked }) => savePreference('desktop-alerts', checked)} />
    <Switch label="Weekly digest" defaultChecked onValueChange={(_, { checked }) => savePreference('weekly-digest', checked)} />
    <Switch
      label="Email alerts"
      checked={alerts}
      onValueChange={(_, { checked }) => setAlerts(checked)}
    />
    <p>Alert preview: <output>{alerts ? 'Enabled' : 'Disabled'}</output></p>
  </main>
}
