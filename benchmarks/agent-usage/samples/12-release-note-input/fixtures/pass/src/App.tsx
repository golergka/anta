import { useState } from 'react'
import { Input, Select, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const audiences = [
  { value: 'internal', label: 'Internal' },
  { value: 'public', label: 'Public' },
]

export function App() {
  const [audience, setAudience] = useState<string | null>('internal')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const key = audience ?? 'internal'
  const note = drafts[key] ?? ''
  const setNote = (value: string) =>
    setDrafts((previous) => ({ ...previous, [key]: value }))

  return (
    <main style={{ maxWidth: 560, margin: '24px auto', paddingInline: 16 }}>
      <Title level={1}>Release notes</Title>
      <Select
        label="Audience"
        options={audiences}
        value={audience}
        onValueChange={setAudience}
      />
      <Input
        label="Release note"
        multiline
        rows={4}
        value={note}
        onValueChange={(_, { value }) => setNote(value)}
      />
      <section aria-label="Preview">
        <Title level={2}>Preview</Title>
        <pre>{`${note}`}</pre>
      </section>
    </main>
  )
}
