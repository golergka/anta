import { Tooltip } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <button aria-label="Copy link">
        ⧉
        <Tooltip delay={50} truncatedOnly>
          <span>Copies the share link</span>
        </Tooltip>
      </button>
    </main>
  )
}
