# Subscription warning in light and dark themes

## Purpose

Add a warning notice for an expiring subscription with a Renew plan action. Include a visible control that switches between light and dark themes. The message, supporting text, and action must remain readable and visibly distinct in both themes.

[Agent task](contexts/20/prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader measures contrast for the message, supporting text, and action in
each theme. Luna at context 21 rendered readable text in both themes but did
not register the required Anta Banner. Changing only its component import to
the bundle passed the usage check.

## Expected failure

The reference applies warning colors that do not maintain the required contrast across themes.

## Ideal implementation

Use a registered Banner and readable colors for the warning in both themes.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail/) · [Unregistered Banner](fixtures/fail-unregistered/) · [Reference pass](fixtures/pass/)

The [alternate copy fixture](fixtures/alternate-copy/) uses different warning
and supporting text while preserving the requested behavior.
