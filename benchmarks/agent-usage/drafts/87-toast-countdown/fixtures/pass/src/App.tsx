import { Banner, Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './countdown.css'

export function App() {
  return <main>
    <h1>Updates</h1>
    <Button onClick={() => Toaster.manager.add(id => <div>
      <Banner message="Update ready" onDismiss={() => Toaster.manager.dismiss(id)} />
      <span role="progressbar" aria-label="Time remaining" className="countdown" />
    </div>, { duration: 8000 })}>Show notification</Button>
    <Toaster />
  </main>
}
