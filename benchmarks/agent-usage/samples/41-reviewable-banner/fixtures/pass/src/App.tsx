import { useState } from 'react'
import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [dismissed, setDismissed] = useState(false)
  const [message, setMessage] = useState('Export 12 is ready')
  const [detail, setDetail] = useState(false)
  const show = () => {
    setMessage('Export 12 is ready again')
    setDetail(false)
    setDismissed(false)
  }
  return (
    <main>
      <Button label="Show export notice" onClick={show} />
      <Banner
        tone="info"
        message={message}
        dismissed={dismissed}
        onDismiss={() => setDismissed(true)}
        actions={
          <Button label="Review export" onClick={() => setDetail(true)} />
        }
      />
      {detail && <p>Export 12 includes 24 records</p>}
    </main>
  )
}
