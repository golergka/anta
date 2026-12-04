import { useState } from 'react'
import { Checkbox, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [t, setT] = useState(false),
    [s, setS] = useState(''),
    [e, setE] = useState(''),
    [r, setR] = useState('')
  return (
    <main>
      <form
        onSubmit={(x) => {
          x.preventDefault()
          if (t && !s) {
            setE('Serial required')
            return
          }
          setE('')
          setR(t ? `Serial: ${s}` : 'Serial: none')
        }}
      >
        <Checkbox
          label="Register this device"
          checked={t}
          onStateChange={(_, { next }) => setT(next === true)}
        />
        <Input
          label="Serial number"
          value={s}
          onInput={(e) => setS(e.target.value)}
        />
        <button>Submit</button>
        {e && <p role="alert">{e}</p>}
        <div role="status">{r}</div>
      </form>
    </main>
  )
}
