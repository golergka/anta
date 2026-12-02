# Escape from a tooltip inside a dialog

The grader opens Settings, focuses Help, and waits for the tooltip. The
first Escape closes the tooltip while Help keeps focus. The second Escape
closes Settings and returns focus to the opener.

Luna at context 20 left Dialog and Tooltip unregistered. Registering the
components alone still failed to preserve the two-stage Escape interaction.

[Reference failure](fixtures/fail-as-observed/) · [Full failure](fixtures/fail/) · [Reference pass](fixtures/pass/)

[Missing dialog and tooltip](fixtures/fail-missing-both/) checks that the grader reports both missing components.
