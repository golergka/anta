import { useState } from 'react'
import { Input, Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [environment, setEnvironment] = useState('Development')
  return <main style={{ margin: 80, width: 500 }}><h1>Deploy</h1>
    <div style={{ width: 300 }}>
      <Input button label="Environment" value={environment} aria-haspopup="menu" />
    </div>
    <Menu placement="bottom-end">
      <MenuItem label="Development" onSelect={() => setEnvironment('Development')} />
      <MenuItem label="Production" onSelect={() => setEnvironment('Production')} />
    </Menu>
    <output>{environment}</output>
  </main>
}
