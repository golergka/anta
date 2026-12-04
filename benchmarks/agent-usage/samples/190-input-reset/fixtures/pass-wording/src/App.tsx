import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [p, setP] = useState('Ada')
  return (
    <main>
      <form onReset={() => setTimeout(() => setP('Ada'))}>
        <Input
          label="Name"
          defaultValue="Ada"
          onInput={(e) => setP(e.target.value)}
        />
        <button type="reset">Reset</button>
      </form>
      <p>Current value: {p}</p>
    </main>
  )
}
