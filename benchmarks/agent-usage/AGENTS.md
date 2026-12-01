# Benchmark samples

- Keep sample-specific files together in `samples/<id>/`. Put the model’s task in `prompt.md` and private authoring notes in `README.md`.
- In each sample document, link to two integration fixtures labeled **Reference failure** and **Reference pass**. Keep both links outside the agent prompt.
- Run both fixtures through the production grader. Each fixture directory contains the app source and its expected scores.
- Make the failure fixture reproduce the recorded mistake. Check which requirements it still meets. Give the pass fixture full credit for a valid implementation.
- Keep additional fixtures when they protect a valid alternative or distinguish two failures with similar symptoms.
- Use Luna for benchmark submissions. Use Sol or Terra for review as requested. Ask before running a different submission model.
