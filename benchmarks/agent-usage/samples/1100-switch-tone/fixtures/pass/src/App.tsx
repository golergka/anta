import { Switch } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main>
      <h1>Notification settings</h1>
      <Switch label="Email digest" tone="brand" defaultChecked />
      <Switch label="Product updates" />
      <Switch label="Security alerts" tone="brand" toneScope="selected" />
    </main>
  )
}
