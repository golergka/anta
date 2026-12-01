import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <h1>Updates</h1>
    <Button onClick={() => Toaster.manager.add(() => 'Update ready', { duration: 8000 })}>Show notification</Button>
    <Toaster />
  </main>
}
