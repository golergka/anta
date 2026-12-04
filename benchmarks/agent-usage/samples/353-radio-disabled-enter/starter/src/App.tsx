import { useState } from 'react'
import { RadioGroup } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
const options = [
  { value: 'standard', label: 'Standard' },
  { value: 'express', label: 'Express', disabled: true },
  { value: 'economy', label: 'Economy' },
]
export function App() {
  const [value, setValue] = useState('standard'),
    [receipt, setReceipt] = useState('')
  return (
    <main>
      <form
        onKeyDown={(e) => {
          if (e.key === 'Enter') e.currentTarget.requestSubmit()
        }}
        onSubmit={(e) => {
          e.preventDefault()
          setReceipt(
            `Delivery: ${new FormData(e.currentTarget).get('delivery')}`,
          )
        }}
      >
        <RadioGroup
          name="delivery"
          label="Delivery"
          value={value}
          onKeyDown={(e) => {
            if (e.key === 'ArrowDown') setValue('economy')
          }}
          onStateChange={(_, { next }) => next && setValue(next)}
          options={options}
        />
        <div role="status">{receipt}</div>
      </form>
    </main>
  )
}
