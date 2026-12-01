import { useState } from 'react'
import { Button } from '@antadesign/anta'
import { Toaster } from '@antadesign/anta/bundle'

export function Activity() {
  const [expanded, setExpanded] = useState(false)
  return <section aria-label="Activity">
    <Button onClick={() => Toaster.manager.add(() => 'Data synced')}>Show status</Button>
    <Button onClick={() => setExpanded(value => !value)}>Details</Button>
    {expanded && <p>No pending changes</p>}
  </section>
}
