export function App() {
  return (
    <main>
      <button title="Copies the share link" aria-label="Copy link">
        ⧉
      </button>
      <style>
        {'button:hover + span { display: block } span { display: none }'}
      </style>
      <span>Copies the share link</span>
    </main>
  )
}
