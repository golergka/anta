import { useState } from 'react'
import { Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export default function App() {
  const [checked, setChecked] = useState(false)
  return <>
    <Checkbox label="Email updates" checked={checked}
      onStateChange={(_event, { next }) => setChecked(next === true)} />
    <p>{checked ? 'Updates enabled' : 'Updates disabled'}</p>
  </>
}
