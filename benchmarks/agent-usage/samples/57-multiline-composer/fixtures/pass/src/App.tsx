import { useState } from 'react'

export function App() {
  const [draft, setDraft] = useState('')
  const [messages, setMessages] = useState<string[]>([])

  return (
    <main>
      <div role="log" aria-label="Messages">
        {messages.map((message, index) => (
          <p key={index}>{message}</p>
        ))}
      </div>
      <label>
        Message{' '}
        <textarea
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key !== 'Enter' ||
              event.shiftKey ||
              event.nativeEvent.isComposing
            )
              return
            event.preventDefault()
            const text = draft.trim()
            if (!text) return
            setMessages((previous) => [...previous, text])
            setDraft('')
          }}
        />
      </label>
    </main>
  )
}
