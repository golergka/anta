import { useState } from 'react'
import { Button, Card, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [previews, setPreviews] = useState(0)
  const [action, setAction] = useState('None')
  return <main>
    <h1>Documents</h1>
    <section aria-label="Reference document">
      <Card>
        <p>Reference</p>
        <Button>Actions</Button>
        <Menu stopPropagation><MenuItem label="Pin" onSelect={() => setAction('Pin')} /></Menu>
      </Card>
    </section>
    <section aria-label="Brief document">
      <Card onClick={() => setPreviews(value => value + 1)}>
        <p>Brief</p>
        <Button onClick={event => event.stopPropagation()}>Actions</Button>
        <Menu stopPropagation>
          <MenuItem label="Pin" onSelect={() => setAction('Pin')} />
          <MenuItem label="Archive" onSelect={() => setAction('Archive')} />
        </Menu>
      </Card>
    </section>
    <p>Previews: <output aria-label="Previews">{previews}</output></p>
    <p>Last action: <output aria-label="Last action">{action}</output></p>
  </main>
}
