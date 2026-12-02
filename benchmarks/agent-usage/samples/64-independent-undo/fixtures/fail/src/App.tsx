import { useState } from 'react'
export function App() {
  const [messages, setMessages] = useState(['Quarterly report', 'Team update'])
  const [archived, setArchived] = useState<string[]>([])
  const [last, setLast] = useState<string | null>(null)
  const archive = (message: string) => {
    setMessages((items) => items.filter((item) => item !== message))
    setArchived((items) => [...items, message])
    setLast(message)
  }
  const undo = (message: string) => {
    if (last) setMessages((items) => [...items, last])
    setArchived((items) => items.filter((item) => item !== message))
  }
  return (
    <main>
      <h1>Inbox</h1>
      {messages.map((message) => (
        <div data-message={message} key={message}>
          <span>{message}</span>
          <button onClick={() => archive(message)}>Archive</button>
        </div>
      ))}
      {archived.map((message) => (
        <div data-undo={message} key={message}>
          <span>{message} archived</span>
          <button onClick={() => undo(message)}>Undo</button>
        </div>
      ))}
    </main>
  )
}
