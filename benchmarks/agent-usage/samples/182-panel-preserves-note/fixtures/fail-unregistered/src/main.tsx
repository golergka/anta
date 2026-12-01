import { createRoot } from 'react-dom/client'
import { App } from './App'
import '@antadesign/anta/bundle.css'
import '@antadesign/anta/theme-antune.css'
import './styles.css'

createRoot(document.getElementById('root')!).render(<App />)
