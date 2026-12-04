# Team filter search

## Purpose

Check that team prefix search tolerates surrounding spaces and selecting a result updates the active filters.

[Agent task](prompt.md) · [Browser grader](grader.mjs)

## Scoring

The grader records these behavior checks:

- Prefix matches Alpha.
- Non-prefix text does not match.
- Surrounding spaces do not change matches.
- Selection updates filters.

Anta use requires an Anta Menu for the Team filter.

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
