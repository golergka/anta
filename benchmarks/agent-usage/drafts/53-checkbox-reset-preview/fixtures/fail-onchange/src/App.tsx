import { Button, Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import { useState } from 'react'

export function App() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true)

  return <main><h1>Notifications</h1><form onReset={() => setNotificationsEnabled(true)}>
    <Checkbox
      name="notifications"
      checked={notificationsEnabled}
      onChange={(event) => setNotificationsEnabled((event.target as HTMLInputElement).checked)}
    >
      Notifications
    </Checkbox>
    <span aria-live="polite">{notificationsEnabled ? 'Enabled' : 'Disabled'}</span>
    <Button type="reset">Reset</Button>
  </form></main>
}
