export function App() {
  return (
    <main>
      <h1>Digest settings</h1>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          document.querySelector('[role=status]').textContent = 'email'
        }}
      >
        <label>
          <input type="checkbox" name="channel" value="email" defaultChecked />
          Email
        </label>
        <label>
          <input type="checkbox" value="sms" />
          SMS
        </label>
        <button type="submit">Submit</button>
        <div role="status" />
      </form>
    </main>
  )
}
