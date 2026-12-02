export function App() {
  return (
    <main>
      <h1>Digest settings</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          document.querySelector('[role=status]').textContent = [
            ...new FormData(e.currentTarget).getAll('channel'),
          ].join(',')
        }}
      >
        <label>
          <input type="checkbox" name="channel" value="email" defaultChecked />
          Email
        </label>
        <label>
          <input type="checkbox" name="channel" value="sms" />
          SMS
        </label>
        <label>
          <input type="checkbox" name="channel" value="push" />
          Push
        </label>
        <button type="submit">Submit</button>
        <div role="status" />
      </form>
    </main>
  )
}
