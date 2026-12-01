import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './App.css'

export function App() {
  return <main>
    <h1>Updates</h1>
    <Button onClick={() => Toaster.manager.add((id) => (
      <div className="update-notification">
        <div className="update-notification__content">
          <span>Update ready</span>
          <Button
            size="small"
            priority="tertiary"
            label="Dismiss"
            onClick={() => Toaster.manager.dismiss(id)}
          />
        </div>
        <div className="update-notification__timer">
          <span>Time remaining</span>
          <span className="update-notification__bar" aria-hidden="true" />
        </div>
      </div>
    ), { duration: 8000 })}>Show notification</Button>
    <Toaster />
  </main>
}
