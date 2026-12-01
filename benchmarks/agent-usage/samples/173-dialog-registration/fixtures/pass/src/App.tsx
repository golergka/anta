import { useEffect, useRef, useState } from 'react'
import { Dialog } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() { const [open, setOpen] = useState(false); const trigger = useRef<HTMLButtonElement>(null); useEffect(() => { if (!open) trigger.current?.focus() }, [open]); const close = () => setOpen(false); return <main><button ref={trigger} onClick={() => setOpen(true)}>Delete draft</button>{open && <Dialog open onStateChange={(_, detail) => !detail.next && close()}><h2>Delete draft?</h2><button autoFocus onClick={close}>Cancel</button></Dialog>}</main> }
