import { ButtonCopy } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

export function App() {
  return <main>
    <article id="release">
    <div aria-label="Toolbar">
      <ButtonCopy copyNode="#release" label="Copy release" />
      <ButtonCopy copy="Release format: HTML" label="Copy format" />
    </div>
      <h1>Spring release</h1>
      <p><strong>New</strong> search and <em>faster</em> reports.</p>
    </article>
  </main>
}
