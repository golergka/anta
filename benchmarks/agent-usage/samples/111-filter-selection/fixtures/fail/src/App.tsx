import { useState } from 'react'
export function App() {
  const names = ['Ada', 'Ben', 'Cara']
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState<string[]>([])
  const shown = names.filter((name) =>
    name.toLowerCase().includes(query.toLowerCase()),
  )
  return (
    <main>
      <h1>Contacts</h1>
      <label>
        Search contacts
        <input
          aria-label="Search contacts"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setChosen([])
          }}
        />
      </label>
      <p role="status">Selected: {chosen.length}</p>
      {shown.map((name) => (
        <label key={name}>
          <input
            type="checkbox"
            aria-label={name}
            checked={chosen.includes(name)}
            onChange={() =>
              setChosen((items) =>
                items.includes(name)
                  ? items.filter((item) => item !== name)
                  : [...items, name],
              )
            }
          />
          {name}
        </label>
      ))}
    </main>
  )
}
