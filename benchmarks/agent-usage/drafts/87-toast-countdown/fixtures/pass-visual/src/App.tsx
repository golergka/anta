import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
import './App.css'

const NOTIFICATION_DURATION = 8000

function UpdateNotification({ onDismiss }: { onDismiss: () => void }) {
  return <section className="update-notification" aria-label="Update notification">
    <div className="update-notification__content">
      <strong>Update ready</strong>
      <button
        type="button"
        className="update-notification__dismiss"
        data-toast-dismiss
        aria-label="Dismiss update notification"
        onClick={onDismiss}
      >
        Dismiss
      </button>
    </div>
    <div className="update-notification__countdown" aria-hidden="true">
      <span>Time remaining</span>
      <span className="update-notification__track">
        <span className="update-notification__bar" />
      </span>
    </div>
  </section>
}

export function App() {
  const showNotification = () => {
    const manager = Toaster.manager
    let id = ''
    id = manager.add(() => <UpdateNotification onDismiss={() => manager.dismiss(id)} />, {
      duration: NOTIFICATION_DURATION,
    })
  }

  return <main>
    <h1>Updates</h1>
    <Button onClick={showNotification}>Show notification</Button>
    <Toaster />
  </main>
}
