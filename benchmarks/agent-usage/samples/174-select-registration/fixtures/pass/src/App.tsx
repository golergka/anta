import { useState } from 'react'
import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [value, setValue] = useState('alice')
  return (
    <main>
      <Select
        label="Assignee"
        value={value}
        options={[
          { value: 'alice', label: 'Alice' },
          { value: 'bob', label: 'Bob' },
          { value: 'casey', label: 'Casey' },
        ]}
        onValueChange={(_, attrs) => setValue(attrs.value)}
      />
      <p role="status">Assignee: {value}</p>
    </main>
  )
}
