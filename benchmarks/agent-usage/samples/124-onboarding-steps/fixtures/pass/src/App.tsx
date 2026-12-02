import { useState } from 'react'

export function App() {
  const [step, setStep] = useState(1)
  const [name, setName] = useState('')
  const [team, setTeam] = useState('')
  if (step === 3)
    return (
      <main>
        <p>
          {name} / {team}
        </p>
      </main>
    )
  return (
    <main>
      <p>Step {step}</p>
      <form
        key={step}
        onSubmit={(event) => {
          event.preventDefault()
          setStep(step + 1)
        }}
      >
        {step === 1 ? (
          <>
            <input
              key="name"
              required
              aria-label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
            <button type="submit">Next</button>
          </>
        ) : (
          <>
            <input
              key="team"
              required
              aria-label="Team"
              value={team}
              onChange={(event) => setTeam(event.target.value)}
            />
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault()
                setStep(1)
              }}
            >
              Back
            </button>
            <button type="submit">Submit</button>
          </>
        )}
      </form>
    </main>
  )
}
