import { useState } from 'react'
import { Text, Title } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [query, setQuery] = useState('')

  return (
    <aside aria-label="Feed sidebar" style={{ maxWidth: 320, padding: 16 }}>
      <section>
        <Title level={4}>Trending topics</Title>
        <ul>
          <li><Text>The creative process</Text></li>
          <li><Text>Open source</Text></li>
          <li><Text>Architecture</Text></li>
        </ul>
      </section>
    </aside>
  )
}
