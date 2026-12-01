# Copy the current result summary

The grader reads plain text and rich HTML from the clipboard after **Refresh
result**. It checks that the clipboard includes only the current report
content and preserves the requested formatting.

Luna at context 21 left the clipboard empty. The app imported Card and
ButtonCopy without registering them. Registering the components alone left
the clipboard empty in the browser replay.

[Incorrect scope](fixtures/fail/) · [Empty clipboard](fixtures/fail-unregistered/) · [Passing reference](fixtures/pass/)
