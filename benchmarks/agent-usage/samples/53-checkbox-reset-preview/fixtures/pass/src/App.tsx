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
          onStateChange={(_, { next }) => setEnabled(next === true)}
        >
          Notifications
        </Checkbox>
        <p role="status">{enabled ? 'Enabled' : 'Disabled'}</p>
        <Button type="reset">Reset</Button>
      </form>
    </main>
  )
}
