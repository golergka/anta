# Selected-only switch tone

An existing settings page has a brand-colored switch and a neutral switch. The
new switch needs the brand appearance when selected and the neutral appearance
when unselected. The grader compares rendered track and thumb colors to the
existing controls in both states and checks independent toggling.

[Reference failure](fixtures/fail/) uses the existing brand switch's `tone`
without limiting it to the selected state. [Reference pass](fixtures/pass/)
uses `toneScope="selected"`. The [CSS pass](fixtures/pass-css/) sets the off-state colors directly.
Equivalent rendered solutions are also accepted.
