import { useState } from 'react'
export function App() {
  const [speed, setSpeed] = useState('Standard')
  const [receipt, setReceipt] = useState('')
  return (
    <main>
      <h1>Shipping</h1>
      <fieldset>
        <legend>Shipping speed</legend>
        {['Standard', 'Express', 'Overnight'].map((name) => (
          <label key={name}>
            <input
              type="radio"
              name="speed"
              value={name}
              checked={speed === name}
              onChange={() => setSpeed(name)}
            />
            {name}
          </label>
        ))}
      </fieldset>
      <button onClick={() => setReceipt('Standard')}>Submit</button>
      <p role="status">{receipt && `Shipping: ${receipt}`}</p>
    </main>
  )
}
