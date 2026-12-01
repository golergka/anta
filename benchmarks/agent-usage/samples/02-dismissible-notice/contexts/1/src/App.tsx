import { useState } from 'react'
import { Button, Text, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [showNotice, setShowNotice] = useState(true)

  return (
    <main style={{ maxWidth: 720, margin: '24px auto', paddingInline: 16 }}>
      <header style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Title level={1}>System overview</Title>
          <Text>Monitor your infrastructure and services.</Text>
        </div>
        <Button icon="refresh" label="Refresh" onClick={() => setShowNotice(true)} />
      </header>
    </main>
  )
}
