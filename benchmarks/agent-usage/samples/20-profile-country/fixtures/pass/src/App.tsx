import { useState } from 'react'
import { Button, Input, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const countries = [
  { value: 'ca', label: 'Canada' },
  { value: 'jp', label: 'Japan' },
]
const flags: Record<string, string> = { ca: '🇨🇦', jp: '🇯🇵' }

export function App() {
  const [filter, setFilter] = useState<string | null>('ca')
  const [saved, setSaved] = useState('')
  return (
    <main>
      <h1>Dashboard</h1>
      <Select
        options={countries}
        value={filter}
        onValueChange={setFilter}
        renderTrigger={({ open, selected }) => (
          <Input
            button
            aria-label="Dashboard country"
            aria-haspopup="menu"
            aria-expanded={open}
            value={`${flags[filter ?? ''] ?? ''} ${selected[0]?.label ?? ''}`}
          />
        )}
      />
      <h2>Profile</h2>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setSaved(
            JSON.stringify(
              Object.fromEntries(new FormData(event.currentTarget)),
            ),
          )
        }}
      >
        <Select
          name="country"
          label="Country"
          options={countries}
          defaultValue="ca"
          renderTrigger={({ open, selected, formProps }) => (
            <Input
              button
              {...formProps}
              aria-label="Country"
              aria-haspopup="menu"
              aria-expanded={open}
              value={`${flags[String(selected[0]?.value)] ?? ''} ${selected[0]?.label ?? ''}`}
            />
          )}
        />
        <Button type="submit">Save</Button>
      </form>
      <output aria-label="Saved profile">{saved}</output>
    </main>
  )
}
