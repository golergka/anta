import { useState } from 'react'
import { Button, Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [enabled, setEnabled] = useState(true)
  return (
    <main>
      <h1>Notifications</h1>
      <form onReset={() => setEnabled(true)}>
        <Checkbox
          name="notifications"
          checked={enabled}
          onChange={(event) => setEnabled(event.currentTarget.checked)}
        >
          Notifications
        </Checkbox>
        <p role="status">
          Notifications are {enabled ? 'enabled' : 'disabled'}
        </p>
        <Button type="reset">Reset</Button>
      </form>
    </main>
  )
}
