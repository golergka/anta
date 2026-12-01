import { useState } from 'react'
import { Button, Text, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [notice, setNotice] = useState('Example notice')

  return (
    <main style={{ maxWidth: 720, margin: '24px auto', paddingInline: 16 }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Title level={1}>#spring-launch</Title>
        <div style={{ display: 'flex', gap: 8 }}>
          <Button label="Huddle" onClick={() => setNotice('Huddles are a preview')} />
          <Button icon="more" aria-label="More channel options" onClick={() => setNotice('Channel options are a preview')} />
        </div>
      </header>
      <article>
        <Title level={3}>Welcome to spring-launch</Title>
        <Text>This is the beginning of the channel.</Text>
      </article>
    </main>
  )
}
