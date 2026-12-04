import { Toaster, Button, createToaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export const activityToasts = createToaster()
export function App() {
  return (
    <main>
      <section>
        <h2>Activity</h2>
        <Toaster toaster={activityToasts} />
      </section>
      <section>
        <h2>Settings</h2>
        <Button label="Save settings" />
        <Toaster toaster={createToaster()} />
      </section>
    </main>
  )
}
