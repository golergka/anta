import { Banner, Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <Banner
      message="Example notice"
      closable={false}
      actions={<Button label="Dismiss" data-banner-dismiss />}
    />
  )
}
