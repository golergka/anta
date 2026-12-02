import { useState } from 'react'
import { Button, ButtonCopy, Card, Tag, Text, Title } from '@antadesign/anta'

export function App() {
  const [refreshed, setRefreshed] = useState(false)

  const heading = refreshed ? 'Result updated' : 'Initial result'
  const explanation = refreshed ? 'Improved search' : 'Old search'

  return (
    <main className="page-shell">
      <section className="intro" aria-labelledby="page-title">
        <Text size="small" tone="muted">
          SEARCH QUALITY
        </Text>
        <Title id="page-title" level={1}>
          Result summary
        </Title>
        <Text tone="muted">
          Review the latest result before sharing it with your team.
        </Text>
      </section>

      <Card
        size="large"
        tone="info"
        priority="primary"
        header={
          <Text size="small" tone="muted">
            SEARCH RESULT
          </Text>
        }
        footer={
          <div className="card-actions">
            <Button
              priority="secondary"
              label="Refresh result"
              onClick={() => setRefreshed(true)}
            />
            <ButtonCopy
              priority="primary"
              label="Copy summary"
              copyNode="[data-copy-source]"
              aria-label="Copy summary"
            />
          </div>
        }
      >
        <div data-copy-source className="result-content">
          <Title level={2}>{heading}</Title>
          {refreshed && <Tag tone="success">Ready for review</Tag>}
          <Text className="explanation">
            <em>{explanation}</em>
          </Text>
        </div>
      </Card>
    </main>
  )
}
