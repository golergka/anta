import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main>
      <h1>Notification settings</h1>
      <style>{`a-switch.security { --switch-track-off-stroke: var(--switch-track-off-stroke-neutral); --switch-thumb-off: var(--switch-track-off-stroke-neutral); }`}</style>
      <Switch label="Email digest" tone="brand" defaultChecked />
      <Switch label="Product updates" />
      <Switch label="Security alerts" tone="brand" className="security" />
    </main>
  )
}
