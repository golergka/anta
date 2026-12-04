import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export default function App() {
  const [count, setCount] = useState(0)
  return <Button label={`Count: ${count}`} onClick={() => setCount(count + 1)} />
}
