# Panel maximize preserves children

Test documented Anta Panel maximize/restore behavior and child-state preservation.

[Context prompt](contexts/21/prompt.md) · [Browser grader](grader.mjs)

[Reference failure](fixtures/fail) · [Reference pass](fixtures/pass)

Luna at context 21 imported the components without registering them. The note
field and panel controls were unavailable. Replacing only the package import
with the bundle import passed all three browser checks.

[Unregistered reference](fixtures/fail-unregistered/)
