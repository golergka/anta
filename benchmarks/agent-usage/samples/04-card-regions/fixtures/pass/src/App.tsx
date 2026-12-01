import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <Card header={<h2 style={{ margin: 0 }}>Title</h2>} subtitle="Subtitle">
      <p style={{ margin: 0 }}>Body</p>
    </Card>
  )
}
