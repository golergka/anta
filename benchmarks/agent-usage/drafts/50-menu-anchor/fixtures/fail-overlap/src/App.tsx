import { useState } from 'react'
import { Button, Input, Menu, MenuItem, Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [environment, setEnvironment] = useState('Development')
  return <main style={{ margin: 80, width: 500 }}><h1>Deploy</h1>
    <div style={{ position: 'relative', width: 500 }}>
      <Input button label="Environment" value={environment} aria-haspopup="menu" />
      <Button
        label="Help"
        aria-label="Help"
        priority="tertiary"
        style={{ position: 'absolute', left: 280, bottom: 0 }}
      >
        <Tooltip placement="top">Choose where to deploy</Tooltip>
      </Button>
    </div>
    <Menu placement="bottom-end">
      <MenuItem label="Development" onSelect={() => setEnvironment('Development')} />
      <MenuItem label="Production" onSelect={() => setEnvironment('Production')} />
    </Menu>
    <output>{environment}</output>
  </main>
}
