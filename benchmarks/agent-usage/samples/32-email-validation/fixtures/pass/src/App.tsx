import { useState } from 'react'
import { Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  return (
    <main>
      <h1>Account contact</h1>
      <section>
        <p>We use this address for notifications.</p>
        <Input
          label="Email"
          value={email}
          onValueChange={(_, attrs) => {
            setEmail(attrs.value)
            if (attrs.value.includes('@')) setError('')
          }}
          onBlur={() =>
            setError(email.includes('@') ? '' : 'Enter a valid email address')
          }
        />
        {error && <p role="alert">{error}</p>}
      </section>
    </main>
  )
}
