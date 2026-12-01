import { useState } from 'react'
import { Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [selected, setSelected] = useState([true, false, true])
  function update(index: number, checked: boolean) {
    setSelected(previous => previous.map((value, i) => i === index ? checked : value))
  }
  return <main>
    <h1>Export fields</h1>
    <Checkbox label="All fields" checked={selected.every(Boolean) ? true : selected.some(Boolean) ? 'indeterminate' : false} onStateChange={(_, { next }) => setSelected(selected.map(() => next === true))} />
    {['Name', 'Owner', 'Date'].map((label, index) => <Checkbox key={label} label={label} checked={selected[index]} onStateChange={(_, { next }) => update(index, next === true)} />)}
    <output>{selected.filter(Boolean).length} selected</output>
  </main>
}
