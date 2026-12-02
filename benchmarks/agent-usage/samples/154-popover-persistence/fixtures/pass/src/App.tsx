import { useEffect, useRef, useState } from 'react'

export function App() {
  const [open, setOpen] = useState(false)
  const [email, setEmail] = useState(false)
  const [push, setPush] = useState(false)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const dismiss = (event: PointerEvent) => {
      if (event.target instanceof Node && !panel.current?.contains(event.target)) setOpen(false)
    }
    document.addEventListener('pointerdown', dismiss)
    return () => document.removeEventListener('pointerdown', dismiss)
  }, [open])

  return <main>
    <button onClick={() => setOpen(true)}>Notification preferences</button>
    {open && <div ref={panel} role="dialog" aria-label="Notification preferences"
      onKeyDown={event => event.key === 'Escape' && setOpen(false)}>
      <label>Email <input type="checkbox" checked={email}
        onChange={event => setEmail(event.target.checked)} /></label>
      <label>Push <input type="checkbox" checked={push}
        onChange={event => setPush(event.target.checked)} /></label>
    </div>}
  </main>
}
