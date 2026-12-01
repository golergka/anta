import { Banner, Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './app.css'

const UPDATE_DURATION = 8000

function UpdateNotification({ id }: { id: string }) {
  return <Banner
    className="update-notification"
    round
    message="Update ready"
    onDismiss={() => Toaster.manager.dismiss(id)}
  >
    <div className="update-countdown" role="progressbar" aria-label="Time remaining" aria-valuemin={0} aria-valuemax={100}>
      <span>Time remaining</span>
      <span className="update-countdown-track" aria-hidden="true">
        <span className="update-countdown-fill" />
      </span>
    </div>
  </Banner>
}

export function App() {
  return <main>
    <h1>Updates</h1>
    <Button onClick={() => Toaster.manager.add((id) => <UpdateNotification id={id} />, { duration: UPDATE_DURATION })}>Show notification</Button>
    <Toaster />
  </main>
}
