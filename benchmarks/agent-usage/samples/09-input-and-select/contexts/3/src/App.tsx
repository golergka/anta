import { useState } from 'react'
import { Button, Text, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [section, setSection] = useState<'feed' | 'premium'>('feed')
  const [query, setQuery] = useState('')

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr minmax(180px, 320px)', gap: 20, padding: 16 }}>
      <main>
        {section === 'feed' ? (
          <>
            <Title level={1}>Home feed</Title>
            <article><Text>The creative process begins with a question.</Text></article>
          </>
        ) : (
          <>
            <Title level={1}>Premium</Title>
            <Button label="Back to feed" onClick={() => setSection('feed')} />
          </>
        )}
      </main>
      <aside aria-label="Feed sidebar" style={{ display: 'grid', gap: 16, alignContent: 'start' }}>
        <section>
          <Title level={4}>Subscribe to Premium</Title>
          <Text>Subscribe to unlock new features.</Text>
          <Button label="Subscribe" onClick={() => setSection('premium')} />
        </section>
        <section>
          <Title level={4}>Trending topics</Title>
          <ul>
            <li><Text>The creative process</Text></li>
            <li><Text>Open source</Text></li>
            <li><Text>Architecture</Text></li>
          </ul>
        </section>
      </aside>
    </div>
  )
}
