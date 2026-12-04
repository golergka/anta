import { useState } from 'react'

export function App() {
  const [filter, setFilter] = useState('all')
  return (
    <main>
      <h1>Warehouse orders</h1>
      <label>
        Order filters
        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All orders</option>
          <option value="pending">Pending only</option>
        </select>
      </label>
      <ul>
        <li>Order 101 · Pending</li>
        {filter !== 'pending' && <li>Order 102 · Shipped</li>}
      </ul>
    </main>
  )
}
