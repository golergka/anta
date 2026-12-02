export function App() {
  const copy = (html: string, plain: string) => navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([plain], { type: 'text/plain' }) })])
  return <main><section><h1>Report</h1><h2>Summary</h2><p><strong>Important</strong> findings.</p><button onClick={() => copy('<h1>Report</h1><h2>Summary</h2><p></p>', 'Report Summary')}>Copy summary</button></section><section><h2>Citation</h2><p><em>Research</em> report.</p><button onClick={() => copy('<h2>Citation</h2><p></p>', 'Citation')}>Copy citation</button></section></main>
}
