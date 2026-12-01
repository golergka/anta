import { useState } from 'react'
import { Button, Input, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [environment, setEnvironment] = useState('Development')
  const [help, setHelp] = useState(false)
  return <main style={{ margin: 80, width: 500 }}><h1>Deploy</h1>
    <div style={{ display: "flex", alignItems: "end", gap: 12 }}><div style={{ width: 300 }}>
    <Input button label="Environment" value={environment} aria-haspopup="menu" />
    <Menu placement="bottom-end">
      <MenuItem label="Development" onSelect={() => setEnvironment('Development')} />
      <MenuItem label="Production" onSelect={() => setEnvironment('Production')} />
    </Menu>
    </div><Button onClick={() => setHelp(true)}>Help</Button></div>
    {help && <p>Choose where to deploy</p>}
    <output>{environment}</output>
  </main>
}
