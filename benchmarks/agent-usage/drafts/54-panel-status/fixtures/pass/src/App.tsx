import { useState } from 'react'
import { Button, Input, Panel } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [maximized, setMaximized] = useState(false)
  return <main><h1>Workspace</h1><p role="status">{maximized ? 'Maximized' : 'Normal'}</p><div style={{ height: 200 }}>
    <Panel maximized={maximized} onStateChange={(_, { next }) => setMaximized(next)}><Input label="Workspace note" /><Button data-custom-event="paneltoggle">Maximize / restore</Button></Panel>
  </div></main>
}
