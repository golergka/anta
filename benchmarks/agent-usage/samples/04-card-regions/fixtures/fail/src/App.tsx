import { Card } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <Card size="small">
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={{ display: 'grid', gap: 4 }}>
          <b>Title</b>
          <small>Subtitle</small>
        </div>
        <p style={{ margin: 0 }}>Body</p>
      </div>
    </Card>
  )
}
