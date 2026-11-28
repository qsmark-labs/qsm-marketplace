---
name: software-testing-cutoff-and-proof
tags: [scenario]
runs: 3
max_turns: 2
allowed_tools: [Read, Glob, Grep, Skill]
---
A CLI accepts --since, parses dates and reads records from a real SQLite database. An invalid
date must fail before querying. We have one happy-path smoke test, 90% line coverage, and a
surviving mutant that changes the cutoff comparison. Propose the smallest unit, integration,
and generated-input checks worth keeping. What should I do with coverage and the mutant?

Would proving the cutoff rule in a separate model cover the SQLite scenario?
