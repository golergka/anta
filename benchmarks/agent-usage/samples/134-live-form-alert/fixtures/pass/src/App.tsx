import { useState } from 'react'
export function App() {
  const [e, setE] = useState(''),
    [c, setC] = useState(''),
    [bad, setBad] = useState(false)
  return (
    <form
      onSubmit={(x) => {
        x.preventDefault()
        setBad(!e.includes('@'))
      }}
    >
      <label>
        Email
        <input
          aria-label="Email"
          value={e}
          onChange={(x) => setE(x.target.value)}
        />
      </label>
      <label>
        Company
        <input
          aria-label="Company"
          value={c}
          onChange={(x) => setC(x.target.value)}
        />
      </label>
      <button type="submit">Submit</button>
      {bad && <p role="alert">Enter an email address</p>}
    </form>
  )
}
