import '@antadesign/anta/bundle.css'

const result = {
  heading: 'Results',
  rows: 5,
}

export function App() {
  return (
    <main>
      <header aria-label="Query result summary">
        <div>
          <h1>{result.heading}</h1>
          <p>{result.rows} rows returned · Just now</p>
        </div>
      </header>
    </main>
  )
}
