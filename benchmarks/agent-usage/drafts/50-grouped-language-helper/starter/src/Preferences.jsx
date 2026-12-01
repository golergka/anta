import { useState } from 'react'
import { Button, Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const languages = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
]
const asOption = item => ({ value: item.code, label: item.label })
const channels = ['web', 'mobile']
const entries = channels.flatMap(channel => languages.map(language => ({ channel, ...language })))
export function App() {
  const [language, setLanguage] = useState(null)
  const [saved, setSaved] = useState(null)
  return <main><h1>Language preferences</h1>
    <Select label="Language" options={languages.map(asOption)}
      value={language} onValueChange={setLanguage} />
    <Button onClick={() => setSaved({ channel: 'web', code: language })}>Save</Button>
    <output aria-label="Saved preference">{JSON.stringify(saved)}</output>
  </main>
}
