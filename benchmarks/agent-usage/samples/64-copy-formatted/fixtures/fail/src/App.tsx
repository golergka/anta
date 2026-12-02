import { ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main>
      <div aria-label="Toolbar">
        <ButtonCopy copy="Release format: HTML" label="Copy format" />
        <ButtonCopy copyNode="#release" label="Copy release" />
      </div>
      <article id="release">
        <h1>Spring release</h1>
        <p>
          <strong>New</strong> search and <em>faster</em> reports.
        </p>
      </article>
    </main>
  )
}
