import { useState } from 'react'
import { Button } from '@antadesign/anta'

export function Activity() {
  const [expanded, setExpanded] = useState(false)
  return <section aria-label="Activity">
    <Button onClick={() => setExpanded(value => !value)}>Details</Button>
    {expanded && <p>No pending changes</p>}
  </section>
}
