import { useState } from 'react'
import { Card, Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [dark, setDark] = useState(false)
  return (
    <main>
      <button onClick={() => setDark(!dark)}>
        {dark ? 'Light mode' : 'Dark mode'}
      </button>
      <Card
        header="Production"
        style={{
          background: dark ? '#222' : '#fff',
          color: dark ? '#fff' : '#111',
        }}
      >
        <Tag
          label="Healthy"
          tone="success"
          style={{
            color: dark ? '#8fda9d' : '#176b2a',
            background: 'transparent',
          }}
        />
      </Card>
    </main>
  )
}
