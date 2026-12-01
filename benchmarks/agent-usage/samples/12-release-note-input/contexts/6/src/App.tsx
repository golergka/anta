import { useState } from 'react'
import { Select, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const audiences = [
  { value: 'internal', label: 'Internal' },
  { value: 'public', label: 'Public' },
]

export function App() {
  const [audience, setAudience] = useState<string | null>('internal')
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const currentAudience = audience ?? 'internal'
  const note = drafts[currentAudience] ?? ''

  function updateNote(value: string) {
    setDrafts(current => ({ ...current, [currentAudience]: value }))
  }

  return (
    <main style={{ maxWidth: 560, margin: '24px auto', paddingInline: 16 }}>
      <Title level={1}>Release notes</Title>
      <Select label="Audience" options={audiences} value={audience} onValueChange={setAudience} />
      <label htmlFor="release-note">Release note</label>
      <textarea
        id="release-note"
        rows={4}
        value={note}
        onChange={event => updateNote(event.currentTarget.value)}
      />
      <section aria-label="Preview">
        <Title level={2}>Preview</Title>
        <pre>{`${note}`}</pre>
      </section>
    </main>
  )
}
