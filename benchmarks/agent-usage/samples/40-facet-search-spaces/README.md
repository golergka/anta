# Team filter search

The task adds a searchable team facet beside an existing Select. The grader
checks prefix matching and a pasted query with surrounding spaces. [Reference
failure](fixtures/fail/) reuses the Select predicate without adapting the query.
[Reference pass](fixtures/pass/) trims the query before applying the predicate.
The [per-facet pass](fixtures/pass-per-facet/) and [per-facet failure](fixtures/fail-per-facet/)
exercise the same search through a facet submenu.
