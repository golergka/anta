import { Button, Input } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  if (window.location.pathname === '/reset') return <h1>Reset password</h1>

  return (
    <main>
      <form>
        <Input label="Email" type="email" name="email" required />
        <Button label="Sign in" type="submit" />
        <Button label="Forgot password?" href="/reset" />
      </form>
    </main>
  )
}
