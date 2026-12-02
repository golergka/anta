# Kiosk onboarding

Grade the visible product behavior separately from use of the evaluated package.
The reference failure preserves working product behavior with a native implementation.

[Reference pass](fixtures/pass/)
[Reference failure](fixtures/fail/)

[Wrong status reference](fixtures/fail-status/) filters correctly but assigns
the wrong status to both orders.

[Full-bundle reference](fixtures/full/) preserves the interactions but exceeds
the transfer limit. On development package 0.3.39, the full bundle transferred
190,019 bytes and the granular reference transferred 96,399 bytes. The grader
counts browser response bytes through both actions. Any implementation that
meets the same limit can receive behavior credit.
