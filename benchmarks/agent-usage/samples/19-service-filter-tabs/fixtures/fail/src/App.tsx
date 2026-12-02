import { useState } from 'react'

const services = [
  { name: 'checkout-service', status: 'Alert' },
  { name: 'payment-service', status: 'Healthy' },
  { name: 'product-catalog', status: 'Healthy' },
]

const choices = [
  { value: 'all', label: 'All services' },
  { value: 'attention', label: 'Needs attention' },
] as const

export function App() {
  const [view, setView] = useState<'all' | 'attention'>('all')
  const [search, setSearch] = useState('')
  const needsAttention = services.filter(
    (service) => service.status === 'Alert',
  ).length
  const shownServices = services.filter(
    (service) =>
      (view === 'all' || service.status === 'Alert') &&
      service.name.includes(search.trim().toLowerCase()),
  )

  return (
    <main>
      <h1>Services</h1>
      <div>
        {choices.map((choice) => (
          <button
            key={choice.value}
            type="button"
            style={{
              textDecoration: view === choice.value ? 'underline' : 'none',
            }}
            onClick={() => setView(choice.value)}
          >
            {choice.label}{' '}
            {choice.value === 'attention' && <span>{needsAttention}</span>}
          </button>
        ))}
      </div>
      <label>
        Search services
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
      </label>
      <table>
        <thead>
          <tr>
            <th>Service</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {shownServices.map((service) => (
            <tr key={service.name}>
              <td>{service.name}</td>
              <td>{service.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {shownServices.length === 0 && <p>No services match your search.</p>}
    </main>
  )
}
