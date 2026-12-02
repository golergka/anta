import { Toaster, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <Button
        label="Save form"
        onClick={() => {
          Toaster.manager.add(
            (id) => (
              <div>
                <strong>Profile saved</strong>
                <Button
                  label="Dismiss profile"
                  onClick={() => Toaster.manager.dismiss(id)}
                />
              </div>
            ),
            { duration: Infinity },
          )
          Toaster.manager.add(
            (id) => (
              <div>
                <strong>Audit queued</strong>
                <Button
                  label="Dismiss audit"
                  onClick={() => Toaster.manager.dismiss(id)}
                />
              </div>
            ),
            { duration: Infinity },
          )
        }}
      />
      <Toaster />
    </main>
  )
}
