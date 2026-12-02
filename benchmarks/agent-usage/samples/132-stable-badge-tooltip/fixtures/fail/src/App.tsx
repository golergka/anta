export function App() {
  return (
    <main>
      <span>Synced</span>
      <p>Last sync: 2 minutes ago</p>
      <style>{'span:hover + p { color: green }'}</style>
      <span>Synced from main branch</span>
    </main>
  )
}
