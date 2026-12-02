import { useState } from 'react'
import './styles.css'

type CopyableSection = 'summary' | 'citation'

const report = {
  title: 'The state of product discovery',
  summary: {
    heading: 'Summary',
    html: '<p>Teams that make discovery continuous are better able to connect customer needs to measurable product outcomes. The strongest teams combine qualitative research with lightweight experiments, then share what they learn across the organization.</p><p>This report outlines the habits, signals, and operating practices that help product organizations turn insight into action.</p>',
    text: 'Teams that make discovery continuous are better able to connect customer needs to measurable product outcomes. The strongest teams combine qualitative research with lightweight experiments, then share what they learn across the organization.\n\nThis report outlines the habits, signals, and operating practices that help product organizations turn insight into action.',
  },
  citation: {
    heading: 'Citation',
    html: '<p>Anta Research. <em>The state of product discovery</em>. 2026.</p>',
    text: 'Anta Research. The state of product discovery. 2026.',
  },
}

function copyPayload(section: CopyableSection) {
  const source = report[section]
  return {
    html: `<h2>${source.heading}</h2>${source.html}`,
    text: `${source.heading}\n\n${source.text}`,
  }
}

async function writeClipboard(section: CopyableSection) {
  const payload = copyPayload(section)

  if (navigator.clipboard?.write && typeof ClipboardItem !== 'undefined') {
    const item = new ClipboardItem({
      'text/html': new Blob([payload.html], { type: 'text/html' }),
      'text/plain': new Blob([payload.text], { type: 'text/plain' }),
    })
    await navigator.clipboard.write([item])
    return
  }

  // Keep a useful plain-text fallback for browsers without rich clipboard support.
  await navigator.clipboard.writeText(payload.text)
}

export function App() {
  const [copied, setCopied] = useState<CopyableSection | null>(null)

  const handleCopy = async (section: CopyableSection) => {
    try {
      await writeClipboard(section)
      setCopied(section)
      window.setTimeout(() => setCopied(null), 1800)
    } catch {
      setCopied(null)
    }
  }

  return (
    <main className="page-shell">
      <article className="report-card" aria-labelledby="report-title">
        <header className="report-header">
          <div>
            <p className="eyebrow">Research report · 2026</p>
            <h1 id="report-title">{report.title}</h1>
          </div>
          <div className="toolbar" aria-label="Report actions">
            <button type="button" onClick={() => handleCopy('summary')}>
              <span aria-hidden="true">↗</span> Copy summary
            </button>
            <button type="button" onClick={() => handleCopy('citation')}>
              <span aria-hidden="true">⌘</span> Copy citation
            </button>
          </div>
        </header>

        <div className="rule" />
        <section className="report-body">
          <p className="kicker">Executive brief</p>
          <h2>Discovery is a practice, not a phase</h2>
          <div
            className="summary-copy"
            dangerouslySetInnerHTML={{ __html: report.summary.html }}
          />
          <aside className="citation-block" aria-labelledby="citation-heading">
            <h3 id="citation-heading">{report.citation.heading}</h3>
            <div dangerouslySetInnerHTML={{ __html: report.citation.html }} />
          </aside>
        </section>
        <div className="copy-status" role="status" aria-live="polite">
          {copied
            ? `${copied === 'summary' ? 'Summary' : 'Citation'} copied`
            : ''}
        </div>
      </article>
    </main>
  )
}
