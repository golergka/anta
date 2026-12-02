import { useState } from 'react'
import { Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [email, setEmail] = useState(true)
  const [sms, setSms] = useState(false)
  return (
    <main>
      <h1>Notification channels</h1>
      <Checkbox
        label="Select all enabled"
        checked={email !== sms ? 'indeterminate' : email && sms}
        onStateChange={(_, { next }) => {
          setEmail(next === true)
          setSms(next === true)
        }}
      />
      <Checkbox
        label="Email"
        checked={email}
        onStateChange={(_, { next }) => setEmail(next === true)}
      />
      <Checkbox
        label="SMS"
        checked={sms}
        onStateChange={(_, { next }) => setSms(next === true)}
      />
      <Checkbox label="Pager" checked disabled />
    </main>
  )
}
