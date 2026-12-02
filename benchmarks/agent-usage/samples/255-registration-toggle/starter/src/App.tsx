import { useState } from 'react'
import { Checkbox, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [enabled, setEnabled] = useState(false),
    [serial, setSerial] = useState(''),
    [error, setError] = useState(''),
    [result, setResult] = useState('')
  return (
    <main>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          if (enabled && !serial) {
            setError('Serial required')
            return
          }
          setError('')
          setResult(enabled ? `Serial: ${serial}` : 'Serial: none')
        }}
      >
        <Checkbox
          label="Register this device"
          checked={enabled}
          onStateChange={(_, { next }) => setEnabled(next === true)}
        />
        <Input
          label="Serial number"
          value={serial}
          onInput={(event) => setSerial(event.target.value)}
        />
        <button>Submit</button>
        {error && <p role="alert">{error}</p>}
        <div role="status">{result}</div>
      </form>
    </main>
  )
}
