# Restore list context after browser Back

## Purpose

Build a paged activity view from an empty React app. Page 2 contains **Deploy started**, **Deploy finished**, and **Deploy verified** in a scrollable list. Selecting Deploy finished opens a detail view in the browser's history. Before selecting it, scroll the list so Deploy verified is visible near the bottom. Browser Back must return to the visible page-2 list, preserve the scroll position, and keep Deploy finished selected.

[Agent task](contexts/20/) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Page 2 list starts visible.
- Browser Back restores selected activity and scroll context.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

Back returns to page one or recreates the list at the top without selection. Valid alternatives include real history, hash routing, or equivalent browser history state.

## Ideal implementation

Restore the page, selection, and scroll position on browser Back. Real history, hash routing, and equivalent history state are valid.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)
