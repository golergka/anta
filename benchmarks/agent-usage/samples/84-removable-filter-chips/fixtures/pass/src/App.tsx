import { useState } from 'react'
import { Button } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() { const [status, setStatus] = useState(true); return <main><div style={{ display:'flex', flexWrap:'wrap', gap:8 }}><span><span>Owner: Maya</span> <Button size="small" label="Remove Owner: Maya" /></span>{status && <span><span>Status: Failed</span> <Button size="small" label="Remove Status: Failed" onClick={() => setStatus(false)} /></span>}</div>{status ? <><p>3 matching tasks</p></> : <><p>All statuses</p><p>5 matching tasks</p></>}</main> }
