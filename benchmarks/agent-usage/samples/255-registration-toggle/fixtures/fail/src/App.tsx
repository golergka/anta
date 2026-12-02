import { useState } from 'react'
import { Checkbox, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [t, setT] = useState(false),
    [s, setS] = useState(''),
    [r, setR] = useState('')
  return (
    <main>
      <form
        onSubmit={(x) => {
          x.preventDefault()
          setR(`Serial: ${s || 'none'}`)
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
        <div role="status">{r}</div>
      </form>
    </main>
  )
}
