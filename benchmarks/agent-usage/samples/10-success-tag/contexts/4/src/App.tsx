import { useState } from 'react'
import { Button, Title, Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const runs = [
  { id: 'current', name: 'Unit tests', finished: true, failures: 0, checks: 24 },
  { id: 'previous', name: 'Previous unit tests', finished: true, failures: 2, checks: 24 },
  { id: 'integration', name: 'Integration tests', finished: false, failures: 0, checks: 12 },
]

export function App() {
  const [run, setRun] = useState(runs[0])

  return (
    <main style={{ maxWidth: 560, margin: '24px auto', paddingInline: 16 }}>
      <nav aria-label="Test runs">
        {runs.map(candidate => (
          <Button key={candidate.id} label={candidate.name} onClick={() => setRun(candidate)} />
        ))}
      </nav>
      <section aria-label="Run summary">
        <Title level={2}>{run.name}</Title>
        <Text>{run.checks} checks</Text>
      </section>
    </main>
  )
}
