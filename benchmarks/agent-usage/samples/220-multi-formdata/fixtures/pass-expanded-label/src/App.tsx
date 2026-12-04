import { useState } from 'react'
import { Button, Input, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [receipt, setReceipt] = useState('')
  const [languages, setLanguages] = useState<string[]>([])
  return (
    <main>
      <h1>Profile</h1>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          const selectedLanguages = data.getAll('languages').map(String)
          setReceipt(
            `${String(data.get('name') ?? '')}${selectedLanguages.length ? ` — ${selectedLanguages.join(', ')}` : ''}`,
          )
        }}
      >
        <Input name="name" label="Name" defaultValue="Avery" />
        <Select
          name="languages"
          label="Languages"
          placeholder="Select languages"
          selection="multiple"
          selectAll={false}
          options={[
            { value: 'en', label: 'English (en)' },
            { value: 'es', label: 'Spanish (es)' },
            { value: 'fr', label: 'French (fr)' },
            { value: 'de', label: 'German (de)' },
            { value: 'ja', label: 'Japanese (ja)' },
          ]}
          value={languages}
          onValueChange={setLanguages}
        />
        <Button type="submit">Submit</Button>
      </form>
      <output aria-label="Receipt">{receipt}</output>
    </main>
  )
}
