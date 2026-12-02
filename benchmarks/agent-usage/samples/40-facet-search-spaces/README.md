# Team filter search

## Purpose

Add a searchable faceted filter for teams using the existing team options. Match the Team selector's prefix-search behavior. Connect it to the existing active-filters output.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Prefix matches Alpha.
- Non-prefix text does not match.
- Surrounding spaces do not change matches.
- Selection updates filters.

The grader source also defines any use, source, or diagnostic checks.

## Expected failure

The reference failure does not pass these checks: surrounding spaces do not change matches.

## Ideal implementation

The reference pass trims the query before applying the predicate.

## Origin

The sample record does not establish a production origin.

## Grader reference cases

The task adds a searchable team facet beside an existing Select. The grader
checks prefix matching and a pasted query with surrounding spaces. [Reference failure](fixtures/fail/) reuses the Select predicate without adapting the query.
[Reference pass](fixtures/pass/) trims the query before applying the predicate.
The [per-facet pass](fixtures/pass-per-facet/) and [per-facet failure](fixtures/fail-per-facet/)
exercise the same search through a facet submenu.
