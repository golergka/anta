import { useState } from 'react'

export function App() {
  const [receipt, setReceipt] = useState('')
  return (
    <main>
      <h1>Invoice</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setReceipt(
            JSON.stringify(
              Object.fromEntries(new FormData(event.currentTarget)),
            ),
          )
        }}
      >
        <label>
          Customer <input name="customer" defaultValue="Acme" />
        </label>
        <label>
          Invoice terms{' '}
          <select name="terms" defaultValue="net30">
            <option value="net30">Net 30</option>
            <option value="net60">Net 60</option>
          </select>
        </label>
        <button type="submit">Submit invoice</button>
      </form>
      <output>{receipt}</output>
    </main>
  )
}
