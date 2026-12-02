import { ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return (
    <main>
      <article id="release" data-copy-source>
        <div aria-label="Toolbar">
          <ButtonCopy copy="Release format: HTML" label="Copy format" />
          <ButtonCopy copyNode label="Copy release" />
        </div>
        <h1>Spring release</h1>
        <p>
          <strong>New</strong> search and <em>faster</em> reports.
        </p>
      </article>
    </main>
  )
}
