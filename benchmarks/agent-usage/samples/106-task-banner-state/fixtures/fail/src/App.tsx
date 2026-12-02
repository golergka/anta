import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [ok, setOk] = useState(false)
  return (
    <main>
      <ol>
        <li>Run tests</li>
        <li>Build docs</li>
      </ol>
      <Banner
        message={ok ? 'Build docs passed' : 'Build docs failed'}
        actions={
          !ok && <Button label="Retry build" onClick={() => setOk(true)} />
        }
      />
    </main>
  )
}
