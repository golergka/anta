import '@antadesign/anta/bundle.css'
import { Button } from '@antadesign/anta/bundle'
import { useState } from 'react'

export function App() {
  const [pendingOnly, setPendingOnly] = useState(false)
  return (
    <main>
      <h1>Warehouse orders</h1>
      <Button label="Pending only" onClick={() => setPendingOnly(true)} />
      <Button label="Clear filter" onClick={() => setPendingOnly(false)} />
      <ul>
        <li>Order 101 · Pending</li>
        {!pendingOnly && <li>Order 102 · Shipped</li>}
      </ul>
    </main>
  )
}
