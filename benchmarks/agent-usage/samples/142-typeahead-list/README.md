# Typeahead focus in a command list

## Purpose

Build an always-visible command list from an empty React app in this exact order: Build, Browse, Deploy, Delete. Focus the list and type a character to focus a matching command. Repeating the same character cycles through matching commands in order: typing `d` focuses Deploy, then typing `d` again focuses Delete, then `d` again wraps to Deploy. Typing `b` focuses Build, then typing `b` again focuses Browse.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Repeated d cycles Deploy then Delete then Deploy.
- Repeated b cycles Build then Browse.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Typed characters are ignored, matching is not ordered, or repeated prefixes do not cycle. Native/custom listboxes are valid.

## Ideal implementation

Move focus through matching commands in order and wrap for repeated characters.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
