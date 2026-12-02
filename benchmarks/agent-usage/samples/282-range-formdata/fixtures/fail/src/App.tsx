import { useState } from 'react'
import { Slider } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  const [value, setValue] = useState(40),
    [receipt, setReceipt] = useState('')
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setReceipt(String(new FormData(e.currentTarget).get('volume') ?? ''))
        }}
      >
        <Slider
          label="Volume"
          min={0}
          max={100}
          step={1}
          value={value}
          onValueChange={(_, { value }) => setValue(value)}
        />
        <input type="hidden" name="volume" value="40" readOnly />
        <div role="status">Volume: {value}</div>
        <button type="submit">Submit</button>
        <output>{receipt}</output>
      </form>
    </main>
  )
}
