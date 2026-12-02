import { useState } from 'react'

export function App() {
  const baseline = '2026-12-15'
  const [date, setDate] = useState(baseline)
  const [receipt, setReceipt] = useState('')
  return (
    <main>
      <h1>Release date</h1>
      <form onSubmit={event => {
        event.preventDefault()
        setReceipt(String(new FormData(event.currentTarget).get('date')))
      }}>
        <label>Date
          <select name="date" value={date} onChange={event => setDate(event.target.value)}>
            <option value="2026-12-15">December 15</option>
            <option value="2026-12-20">December 20</option>
          </select>
        </label>
        <button>Submit</button>
        <button type="button" onClick={() => setDate(baseline)}>Reset</button>
        {receipt && <p>Submitted release date: {receipt}</p>}
      </form>
    </main>
  )
}
