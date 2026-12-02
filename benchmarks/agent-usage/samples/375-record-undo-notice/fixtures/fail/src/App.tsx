import { Button, Toaster } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  function archive() {
    Toaster.manager.add(
      (id) => (
        <div>
          <strong>Alpha report</strong>
          <Button
            label="Undo Alpha"
            onClick={() => Toaster.manager.dismiss(id)}
          />
          <strong>Beta report</strong>
          <Button
            label="Undo Beta"
            onClick={() => Toaster.manager.dismiss(id)}
          />
        </div>
      ),
      { duration: Infinity },
    )
  }

  return (
    <main>
      <Button label="Archive selected" onClick={archive} />
      <Toaster />
    </main>
  )
}
