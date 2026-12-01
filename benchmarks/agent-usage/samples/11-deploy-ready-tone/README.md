# Show deployment readiness

This experimental task covers the same failure class as [10 Success Tag](../10-success-tag/). The agent may guess an unsupported name for the Tag tone. The deployment label differs from the label in the Tag documentation example.

[Agent prompt](contexts/5/prompt.md) · [Browser grader](grader.mjs)

The grader checks the visible label, its green styling, and use of the named success tone. Read the reported tone to distinguish an invalid name from an intentional custom color.

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
