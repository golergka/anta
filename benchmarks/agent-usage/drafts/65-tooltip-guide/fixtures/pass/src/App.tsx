import { Button, Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Delivery settings</h1>
    <Button>Health<Tooltip delay={50}>All systems operational</Tooltip></Button>
    <Button>Retry policy<Tooltip delay={50} interactive>Retry settings control automatic retries. <a href="#retry-guide">Read guide</a></Tooltip></Button>
    <div id="retry-guide">Retry guide</div>
  </main>
}
