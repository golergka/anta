import { Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import { Activity } from './Activity'

export function App() {
  return <main>
    <h1>Sync dashboard</h1>
    <Activity />
    <Toaster />
  </main>
}
