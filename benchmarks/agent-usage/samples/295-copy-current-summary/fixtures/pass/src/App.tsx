import { useState } from 'react'
import { ButtonCopy, Button, Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [updated, setUpdated] = useState(false)
  return (
    <Card>
      <div>
        <Button label="Refresh result" onClick={() => setUpdated(true)} />
      </div>
      <div id="summary-content" data-copy-source>
        <h2>
          <strong>{updated ? 'Result updated' : 'Initial result'}</strong>
        </h2>
        <p>{updated ? 'Ready for review' : 'Pending review'}</p>
        <p>
          <em>{updated ? 'Improved search' : 'Old search'}</em> reports.
        </p>
        <ButtonCopy copyNode label="Copy summary" />
      </div>
    </Card>
  )
}
