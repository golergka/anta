import { Button, Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Delivery settings</h1>
    <Button>Health<Tooltip delay={50}>All systems operational</Tooltip></Button>
    <Button>Retry policy</Button>
    <div id="retry-guide">Retry guide</div>
  </main>
}
