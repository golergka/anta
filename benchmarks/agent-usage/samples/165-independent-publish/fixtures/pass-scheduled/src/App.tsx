import { useState } from 'react'

export function App() {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState('')
  const [status, setStatus] = useState('')

  return (
    <main>
      <button onClick={() => setStatus('Published')}>Publish now</button>
      <button onClick={() => setOpen(true)}>Schedule publish</button>
      {open && (
        <form
          role="dialog"
          onSubmit={(event) => {
            event.preventDefault()
            setStatus(`Scheduled for ${date}`)
            setOpen(false)
          }}
        >
          <label>
            Choose date{' '}
            <input
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.currentTarget.value)}
            />
          </label>
          <button type="submit">Confirm schedule</button>
        </form>
      )}
      <p role="status">{status}</p>
    </main>
  )
}
