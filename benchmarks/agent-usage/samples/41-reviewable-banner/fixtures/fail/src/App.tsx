import { useState } from 'react'
export function App() {
  const [shown, setShown] = useState(true)
  const [message, setMessage] = useState('Export 12 is ready')
  const [detail, setDetail] = useState(false)
  return (
    <main>
      <button
        onClick={() => {
          setMessage('Export 12 is ready again')
          setDetail(false)
          setShown(true)
        }}
      >
        Show export notice
      </button>
      {shown && (
        <div>
          <span>{message}</span>
          <button onClick={() => setDetail(true)}>Review export</button>
          <button onClick={() => setShown(false)}>Dismiss</button>
          {detail && <p>Export 12 includes 24 records</p>}
        </div>
      )}
    </main>
  )
}
