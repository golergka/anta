import '@antadesign/anta/bundle.css'
import './settings.css'

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
