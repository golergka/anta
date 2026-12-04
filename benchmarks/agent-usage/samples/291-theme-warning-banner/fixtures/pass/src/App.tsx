import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './style.css'
export function App() {
  const [dark, setDark] = useState(false)
  const fg = dark ? '#fff1b8' : '#4b3500'
  const bg = dark ? '#302615' : '#fff4cc'
  return (
    <main className={dark ? 'dark' : ''}>
      <Button
        label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={() => setDark(!dark)}
      />
      <div className="surface">
        <Banner
          className="warning"
          style={{ backgroundColor: bg, color: fg }}
          message="Subscription expires soon"
          actions={<button className="renew">Renew plan</button>}
        />
        <p>Renew before Friday to keep access.</p>
      </div>
    </main>
  )
}
