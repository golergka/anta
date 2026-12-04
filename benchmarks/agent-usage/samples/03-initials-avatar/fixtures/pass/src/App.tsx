import { Avatar } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <Avatar
      name="Jamie Doe"
      size="small"
      round
      generator={{
        headRadiusTop: { mode: 'off' },
        headRadiusBottom: { mode: 'off' },
        bodyBorderRadius: { mode: 'off' },
      }}
    />
  )
}
