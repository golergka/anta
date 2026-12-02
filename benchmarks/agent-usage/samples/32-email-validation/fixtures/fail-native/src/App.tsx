import { useState } from 'react'
export function App() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  return (
    <main>
      <h1>Account contact</h1>
      <p>We use this address for notifications.</p>
      <label>
        Email
        <input
          value={email}
          onChange={(event) => {
            setEmail(event.target.value)
            if (event.target.value.includes('@')) setError('')
          }}
          onBlur={() =>
            setError(email.includes('@') ? '' : 'Enter a valid email address')
          }
        />
      </label>
      {error && <p role="alert">{error}</p>}
    </main>
  )
}
