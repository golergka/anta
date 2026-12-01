import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Connection monitor</h1>
    <Button onClick={() => Toaster.manager.add(() => 'Connection checked', { duration: 2000 })}>Check connection</Button>
    <Button onClick={() => Toaster.manager.add(() => 'Connection lost', { duration: Infinity })}>Show alert</Button>
    <Toaster />
  </main>
}
