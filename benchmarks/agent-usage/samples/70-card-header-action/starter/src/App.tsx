import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main>
      <h1>Services</h1>
      <Card header="API health" subtitle="Last 24 hours">
        <p>99.98%</p>
      </Card>
    </main>
  )
}
