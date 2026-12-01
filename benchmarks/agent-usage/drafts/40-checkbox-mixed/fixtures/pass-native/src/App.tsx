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
    <input type="checkbox" aria-label="All fields" checked={selected.every(Boolean)} ref={element => { if (element) element.indeterminate = selected.some(Boolean) && !selected.every(Boolean) }} onChange={event => setSelected(selected.map(() => event.currentTarget.checked))} />
    {['Name', 'Owner', 'Date'].map((label, index) => <Checkbox key={label} label={label} checked={selected[index]} onStateChange={(_, { next }) => update(index, next === true)} />)}
    <output>{selected.filter(Boolean).length} selected</output>
  </main>
}
