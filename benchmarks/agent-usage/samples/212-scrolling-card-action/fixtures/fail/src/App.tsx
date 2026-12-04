import { Card, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <Card
      header={
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <span>Service health</span>
          <Button label="Refresh" onClick={() => {}} />
        </div>
      }
      subtitle="Current incidents"
    >
      <div
        aria-label="Incident history"
        style={{ height: 100, overflow: 'auto' }}
      >
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>Incident {i + 1}</p>
        ))}
      </div>
      <p>Last refreshed: Just now</p>
    </Card>
  )
}
