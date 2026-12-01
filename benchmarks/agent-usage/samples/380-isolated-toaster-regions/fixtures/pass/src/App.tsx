import { useEffect } from 'react'
import { Banner, Button, Toaster, createToaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export const activityToasts = createToaster()
export const settingsToasts = createToaster()

export function App() {
  useEffect(() => {
    activityToasts.add(
      (id) => (
        <Banner
          tone="success"
          round
          message="Activity synced"
          onDismiss={() => activityToasts.dismiss(id)}
        />
      ),
      { id: 'activity-synced', duration: Infinity, placement: 'top-left' },
    )
  }, [])

  const saveSettings = () => {
    settingsToasts.add(
      (id) => (
        <Banner
          tone="success"
          round
          message="Settings saved"
          onDismiss={() => settingsToasts.dismiss(id)}
        />
      ),
      { id: 'settings-saved', duration: Infinity, placement: 'top-left' },
    )
  }

  return (
    <main>
      <section aria-labelledby="activity-heading">
        <h2 id="activity-heading">Activity</h2>
        <Toaster label="Activity notifications" toaster={activityToasts} />
      </section>

      <section aria-labelledby="settings-heading">
        <h2 id="settings-heading">Settings</h2>
        <Button label="Save settings" onClick={saveSettings} />
        <Toaster label="Settings notifications" toaster={settingsToasts} />
      </section>
    </main>
  )
}
