import { Breadcrumbs } from '@antadesign/anta/bundle'
import '@antadesign/anta/bundle.css'

const projectPath = [
  { label: 'Home', href: '#home' },
  { label: 'Projects', href: '#projects' },
  { label: 'Overview', href: '#overview', current: true },
]
const reportPath = [
  { label: 'Home', href: '#home' },
  { label: 'Workspace', href: '#workspace' },
  { label: 'Research', href: '#research' },
  { label: 'Reports', href: '#reports' },
  { label: 'Q4 report', href: '#q4', current: true },
]

export function App() {
  return <main>
    <h1>Report</h1>
    <Breadcrumbs aria-label="Project location" maxItems={3} items={projectPath} />
    <Breadcrumbs aria-label="Report location" maxItems={3} items={reportPath} />
  </main>
}
