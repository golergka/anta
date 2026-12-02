import { useState } from 'react'
import { Input } from '@antadesign/anta'
import '@antadesign/anta/elements/a-input'
import '@antadesign/anta/bundle.css'
export function App() {
  const [receipt, setReceipt] = useState('')
  return (
    <main>
      <h1>Invoice</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setReceipt(
            String(new FormData(e.currentTarget).get('customer') ?? ''),
          )
        }}
      >
        <Input aria-label="Customer" name="customer" defaultValue="Acme" />
        <p>Existing invoice receipt</p>
        <button type="submit">Existing submit</button>
      </form>
      <output>{receipt}</output>
    </main>
  )
}
