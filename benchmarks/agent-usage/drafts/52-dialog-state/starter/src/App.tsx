import { Button, Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return <main><h1>Settings</h1>
    <Button data-dialog-open="settings">Open settings</Button>
    <Dialog name="settings" header="Settings"><p>Adjust your settings.</p></Dialog>
  </main>
}
