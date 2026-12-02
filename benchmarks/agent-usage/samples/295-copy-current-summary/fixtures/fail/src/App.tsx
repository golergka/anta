import { useState } from 'react'
import { ButtonCopy, Button, Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [updated, setUpdated] = useState(false)
  return (
    <Card>
      <div id="summary">
        <Button label="Refresh result" onClick={() => setUpdated(true)} />
        <ButtonCopy copyNode label="Copy summary" />
      </div>
      <h2>{updated ? 'Result updated' : 'Initial result'}</h2>
      <p>
        <strong>{updated ? 'Result updated' : 'Initial result'}</strong>
      </p>
      <p>
        <em>{updated ? 'Improved search' : 'Old search'}</em> reports.
      </p>
    </Card>
  )
}
