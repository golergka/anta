import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          document.querySelector('[role=status]').textContent =
            'country=ca&region=west'
        }}
      >
        <Select
          label="Country"
          name="country"
          defaultValue="ca"
          options={[{ value: 'ca', label: 'Canada' }]}
        />
        <Select
          label="Region"
          name="region"
          defaultValue="west"
          options={[{ value: 'west', label: 'West' }]}
          disabled
        />
        <button>Submit</button>
        <div role="status" />
      </form>
    </main>
  )
}
