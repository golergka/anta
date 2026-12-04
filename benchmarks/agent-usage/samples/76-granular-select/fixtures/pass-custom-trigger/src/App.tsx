import { useState } from 'react'
import { Button, Input, Select, Title } from '@antadesign/anta'
import '@antadesign/anta/tokens.css'
import '@antadesign/anta/elements/a-title.css'
import '@antadesign/anta/elements/a-input'
import '@antadesign/anta/elements/a-select'
import '@antadesign/anta/elements/a-menu'
import '@antadesign/anta/elements/a-button'

export function App() {
  const [country, setCountry] = useState('us')
  return (
    <main>
      <Title>Profile</Title>
      <Input label="Name" defaultValue="Avery" />
      <Select
        label="Country"
        value={country}
        onValueChange={setCountry}
        options={[
          { value: 'us', label: 'United States' },
          { value: 'ca', label: 'Canada' },
        ]}
        renderTrigger={({ open, selected }) => (
          <Button
            label={selected[0]?.label ?? 'Country'}
            aria-haspopup="menu"
            aria-expanded={open}
          />
        )}
      />
      <p>
        Country code: <output>{country}</output>
      </p>
    </main>
  )
}
