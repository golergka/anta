import { useState } from 'react'
import { Button, Tag, Title } from '@antadesign/anta'
import '@antadesign/anta/tokens.css'
import '@antadesign/anta/elements/a-title.css'
import '@antadesign/anta/elements/a-tag.css'
import '@antadesign/anta/elements/a-button'

export function App() {
  const [attempts, setAttempts] = useState(0)
  function retry() {
    setAttempts((value) => value + 1)
  }
  return (
    <main>
      <Title>Upload</Title>
      <Tag tone="warning">Waiting</Tag>
      <Button onClick={retry}>Retry</Button>
      <p>
        Attempts: <output>{attempts}</output>
      </p>
    </main>
  )
}
