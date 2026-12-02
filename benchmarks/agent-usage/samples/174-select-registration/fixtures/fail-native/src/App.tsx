import { useState } from 'react'
export function App() {
  const [open, setOpen] = useState(false)
  const [value, setValue] = useState('Alice')
  const [choice, setChoice] = useState('Alice')
  return (
    <main>
      <div
        role="combobox"
        aria-label="Assignee"
        aria-expanded={open}
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.preventDefault()
            if (open) {
              setValue(choice)
              setOpen(false)
            } else setOpen(true)
          }
          if (event.key === 'ArrowDown') {
            event.preventDefault()
            setChoice('Bob')
          }
        }}
      >
        {value}
      </div>
      {open && (
        <div role="listbox">
          {['Alice', 'Bob', 'Casey'].map((name) => (
            <div key={name} role="option" aria-selected={choice === name}>
              {name}
            </div>
          ))}
        </div>
      )}
      <p>Assignee: {value}</p>
    </main>
  )
}
