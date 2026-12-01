import { Tag } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <div style={{ background: 'green' }}>
      <Tag tone="success" label="Passed" style={{ filter: 'grayscale(1)' }} />
    </div>
  )
}
