import { useState } from 'react'
import { Button, Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const release =
  'This release improves reliability across the service. The team reviewed monitoring, investigated every alert, and verified the changes with customers before scheduling the next deployment.'
const incident =
  'During the incident the team investigated a series of network errors. Engineers isolated the faulty service, restored normal traffic, and verified that the backlog cleared. The team will update the runbook and share a follow-up after the review.'
export function App() {
  const [expanded, setExpanded] = useState(false)
  return (
    <main style={{ width: 240 }}>
      <h1>Operations</h1>
      <section aria-label="Release notes">
        <h2>Release notes</h2>
        <Text truncate={2} expandable>
          {release}
        </Text>
      </section>
      <section aria-label="Incident">
        <h2>Incident</h2>
        <Text truncate={expanded ? false : 2}>{incident}</Text>
        <Button onClick={() => setExpanded(!expanded)}>
          {expanded ? 'Show less' : 'Show more'}
        </Button>
      </section>
    </main>
  )
}
