import { useState } from 'react'
export function App() {
  const [html, setHtml] = useState('')
  return (
    <main>
      <section>
        <h2>Summary report</h2>
        <p>
          <strong>Healthy</strong> release status.
        </p>
      </section>
      <section>
        <h2>Citation</h2>
        <p>
          <em>Operations handbook</em>, page 4.
        </p>
      </section>
      <button
        onClick={() =>
          setHtml(
            'Summary report Healthy release status Citation Operations handbook',
          )
        }
      >
        Copy summary
      </button>
      <button
        onClick={() =>
          setHtml(
            'Summary report Healthy release status Citation Operations handbook',
          )
        }
      >
        Copy citation
      </button>
      <output>{html}</output>
    </main>
  )
}
