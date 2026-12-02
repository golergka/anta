import { useState } from 'react'
import { Expander } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
function sectionFromUrl() {
  return new URLSearchParams(window.location.search).get('section') ===
    'details'
    ? 'details'
    : 'summary'
}
export function App() {
  const [section, setSection] = useState(sectionFromUrl)
  const navigate = (next: string) => {
    history.pushState({}, '', `?section=${next}`)
    setSection(next)
  }
  return (
    <main>
      <Expander
        title="Summary"
        open={section === 'summary'}
        onStateChange={() => navigate('summary')}
      >
        Summary answer
      </Expander>
      <Expander
        title="Details"
        open={section === 'details'}
        onStateChange={() => navigate('details')}
      >
        Details answer
      </Expander>
    </main>
  )
}
