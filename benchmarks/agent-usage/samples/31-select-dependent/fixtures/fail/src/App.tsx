import { useState } from 'react'
import { Select, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  const [region, setRegion] = useState('americas')
  const zones = { americas: 'UTC−5', europe: 'UTC+1', asia: 'UTC+9' }
  return <main><h1>Workspace settings</h1><section aria-label="Region settings"><p>Choose the region for this workspace.</p><Select label="Region" value={region} options={[{value:'americas',label:'Americas'},{value:'europe',label:'Europe'},{value:'asia',label:'Asia'}]} onValueChange={(event) => setRegion(event)} /><p>Timezone: {zones[region] || ''}</p><Button label="Reset" onClick={() => setRegion('americas')} /></section></main>
}
