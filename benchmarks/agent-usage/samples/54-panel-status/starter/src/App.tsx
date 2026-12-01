import { Button, Input, Panel } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return <main><h1>Workspace</h1><div style={{ height: 200 }}>
    <Panel><Input label="Workspace note" /><Button data-custom-event="paneltoggle">Maximize / restore</Button></Panel>
  </div></main>
}
