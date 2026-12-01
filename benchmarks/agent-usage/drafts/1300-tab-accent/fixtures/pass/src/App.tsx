import { Tabs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Release channels</h1>
    <Tabs noslide label="Release channels" priority="secondary" defaultValue="stable" options={[
      { value: 'stable', label: 'Stable', tone: 'success' },
      { value: 'preview', label: 'Preview', tone: 'warning' },
      { value: 'experimental', label: 'Experimental', tone: '#8b5cf6' },
    ]} />
  </main>
}
