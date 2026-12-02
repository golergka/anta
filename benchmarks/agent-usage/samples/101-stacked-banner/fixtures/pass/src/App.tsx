import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [o, setO] = useState(false)
  return (
    <main>
      <div style={{ position: 'fixed', bottom: 60, left: 0, zIndex: 3 }}>
        <Banner
          message="Import complete"
          actions={<Button label="View import" onClick={() => setO(true)} />}
        />
      </div>
      <div style={{ height: 1200 }}>Import history</div>
      <footer style={{ position: 'fixed', bottom: 0, zIndex: 1 }}>
        Action bar
      </footer>
      {o && <p>Import opened</p>}
    </main>
  )
}
