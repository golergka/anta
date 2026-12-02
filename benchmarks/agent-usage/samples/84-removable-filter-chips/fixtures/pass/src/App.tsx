import { useState } from 'react'
import { Tag, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [owner, setOwner] = useState(true)
  const [status, setStatus] = useState(true)
  return (
    <main>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {owner && (
          <Tag>
            <span>Owner: Maya</span>
            <Button
              label="Remove Owner: Maya filter"
              onClick={() => setOwner(false)}
            />
          </Tag>
        )}
        {status && (
          <Tag>
            <span>Status: Failed</span>
            <Button
              label="Remove Status: Failed filter"
              onClick={() => setStatus(false)}
            />
          </Tag>
        )}
      </div>
      {!status && <p>All statuses</p>}
      <p>{status ? 3 : 5} matching tasks</p>
    </main>
  )
}
