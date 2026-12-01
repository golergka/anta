import { createRoot } from 'react-dom/client'
import '@antadesign/anta/bundle.css'
import '@antadesign/anta'
import './styles.css'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
