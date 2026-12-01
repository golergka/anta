import '@antadesign/anta/bundle.css'

const result = {
  heading: 'Results',
  rows: 5,
  status: 'positive',
}

export function App() {
  return (
    <main>
      <header aria-label="Query result summary" data-result-status={result.status}>
        <div>
          <h1>{result.heading}</h1>
          <p>{result.rows} rows returned · Just now</p>
        </div>
      </header>
    </main>
  )
}
