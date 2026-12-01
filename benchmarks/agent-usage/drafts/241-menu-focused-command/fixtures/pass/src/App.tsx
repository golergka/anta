import { useState } from 'react'
import { Menu, MenuItem } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() { const [status, setStatus] = useState(''); return <main><button>Actions</button><Menu><MenuItem label="Open report" onSelect={() => setStatus('Report opened')} /><MenuItem label="Export report" onSelect={() => setStatus('Report exported')} /></Menu><p role="status">{status}</p></main> }
