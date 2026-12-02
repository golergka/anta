import { Select } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'
export function App() {
  return (
    <main>
      <form>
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
        <output aria-label="Receipt" />
      </form>
    </main>
  )
}
