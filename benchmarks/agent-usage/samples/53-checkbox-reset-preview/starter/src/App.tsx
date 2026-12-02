import { Button, Checkbox } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <h1>Notifications</h1>
      <form>
        <Checkbox name="notifications" defaultChecked>
          Notifications
        </Checkbox>
        <Button type="reset">Reset</Button>
      </form>
    </main>
  )
}
