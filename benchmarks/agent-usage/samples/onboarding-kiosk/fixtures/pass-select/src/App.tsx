import '@antadesign/anta/tokens.css'
import '@antadesign/anta/reset.css'
import '@antadesign/anta/elements/a-select'
import '@antadesign/anta/elements/a-input'
import '@antadesign/anta/elements/a-menu'
import '@antadesign/anta/elements/a-menu-item'
import '@antadesign/anta/elements/a-icon'
import { useState } from 'react'
import { Select } from '@antadesign/anta/components/Select'

const statusOptions = [
  { value: 'pending', label: 'Pending only' },
  { value: 'all', label: 'Clear filter' },
]

export function App() {
  const [statusFilter, setStatusFilter] = useState<string | null>('all')
  const pendingOnly = statusFilter === 'pending'
  return (
    <main>
      <h1>Warehouse orders</h1>
      <Select
        label="Order filters"
        options={statusOptions}
        value={statusFilter}
        indicator="check"
        onValueChange={setStatusFilter}
      />
      <ul>
        <li>Order 101 · Pending</li>
        {!pendingOnly && <li>Order 102 · Shipped</li>}
      </ul>
    </main>
  )
}
