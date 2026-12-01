import { useState } from 'react'
import { Button, Text } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const feedText = { A: 'One', B: 'Two' }

export function App() {
  const [view, setView] = useState<keyof typeof feedText>('A')
  const [section, setSection] = useState<'feed' | 'settings'>('feed')

  return (
    <main style={{ maxWidth: 480, margin: '24px auto', paddingInline: 16 }}>
      <header>
        <Button label="Settings" onClick={() => setSection('settings')} />
      </header>
      <section aria-label={section === 'feed' ? 'Feed' : 'Feed settings'}>
        <Text>{section === 'feed' ? feedText[view] : 'Feed preferences'}</Text>
      </section>
    </main>
  )
}
