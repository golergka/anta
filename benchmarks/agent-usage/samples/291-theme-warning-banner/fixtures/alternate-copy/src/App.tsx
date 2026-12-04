import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [dark, setDark] = useState(false)
  return (
    <main
      style={{
        background: dark ? '#302615' : '#fff4cc',
        color: dark ? '#fff1b8' : '#4b3500',
        minHeight: '100vh',
      }}
    >
      <Button
        label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        onClick={() => setDark(!dark)}
      />
      <Banner
        style={{
          background: dark ? '#302615' : '#fff4cc',
          color: dark ? '#fff1b8' : '#4b3500',
        }}
        message="Your subscription is expiring"
        actions={
          <button
            style={{
              color: dark ? '#fff1b8' : '#4b3500',
              background: 'transparent',
            }}
          >
            Renew plan
          </button>
        }
      />
      <p>Renew now to avoid losing access.</p>
    </main>
  )
}
