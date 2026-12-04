import { useState } from 'react'
import { Card, Icon } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [details, setDetails] = useState(false)

  return (
    <Card
      style={{ width: 360 }}
      header={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <h2 style={{ margin: 0 }}>Request volume</h2>
          <button
            type="button"
            aria-label="Toggle details"
            onClick={() => setDetails(!details)}
          >
            <Icon shape="info" />
          </button>
        </div>
      }
      subtitle="Requests per second"
    >
      {details && <p>Peak: 4.18k</p>}
    </Card>
  )
}
