import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [confirming, setConfirming] = useState(false)
  return (
    <main>
      <Button
        label="Remove access"
        tone="danger"
        onClick={() => setConfirming(true)}
      />
      {confirming && <p>Confirm removal</p>}
    </main>
  )
}
