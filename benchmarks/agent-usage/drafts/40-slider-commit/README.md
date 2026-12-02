# Brightness adjustment

The task updates a preview during adjustment and saves the final value. The
grader checks several drag movements, release, and a keyboard step. [Reference failure](fixtures/fail/) saves on every value change. [Reference pass](fixtures/pass/)
saves on commit.
The [change-event pass](fixtures/pass-change/) saves the latest requested value
from the native change callback.
