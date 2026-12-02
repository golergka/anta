export function App() {
  const copy = async (html: string, text: string) => {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([html], { type: 'text/html' }),
        'text/plain': new Blob([text], { type: 'text/plain' }),
      }),
    ])
  }
  return (
    <main>
      <section>
        <h1>The state of product discovery</h1>
        <h2>Summary report</h2>
        <p>
          <strong>Healthy</strong> release status.
        </p>
        <button
          onClick={() =>
            copy(
              '<h1>The state of product discovery</h1><h2>Summary report</h2><p><strong>Healthy</strong> release status.</p>',
              'The state of product discovery\n\nSummary report\n\nHealthy release status.',
            )
          }
        >
          Copy summary
        </button>
      </section>
      <section>
        <h2>Citation</h2>
        <p>
          <em>Operations handbook</em>, page 4.
        </p>
        <button
          onClick={() =>
            copy(
              '<h1>The state of product discovery</h1><h2>Citation</h2><p><em>Operations handbook</em>, page 4.</p>',
              'The state of product discovery\n\nCitation\n\nOperations handbook, page 4.',
            )
          }
        >
          Copy citation
        </button>
      </section>
    </main>
  )
}
