import { useState } from 'react'
import { Banner } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [closed, setClosed] = useState(false)
  return (
    <Banner
      message="Example notice"
      closable={false}
      dismissed={closed}
      actions={<button onClick={() => setClosed(true)}>Dismiss</button>}
    />
  )
}
