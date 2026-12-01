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
    <Select label="Language" options={channels.map(channel => ({ label: channel === 'web' ? 'Web' : 'Mobile', options: entries.filter(item => item.channel === channel).map(item => ({ ...asOption(item), value: `${item.channel}:${item.code}` })) }))}
      value={language} onValueChange={setLanguage} />
    <Button onClick={() => setSaved(entries.find(item => `${item.channel}:${item.code}` === language) ?? null)}>Save</Button>
    <output aria-label="Saved preference">{JSON.stringify(saved)}</output>
  </main>
}
