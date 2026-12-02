import { useState } from 'react'
export function App() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState(false)
  return (
    <main>
      <h1>Account contact</h1>
      <p>We use this address for notifications.</p>
      <label>
        Email
        <input
          value={email}
          aria-describedby={error ? 'email-error' : undefined}
          aria-invalid={error}
          onBlur={() => setError(email !== '' && !email.includes('@'))}
          onChange={(event) => {
            setEmail(event.target.value)
            if (event.target.value.includes('@')) setError(false)
          }}
        />
      </label>
      {error && <p id="email-error">Enter a valid email address</p>}
    </main>
  )
}
