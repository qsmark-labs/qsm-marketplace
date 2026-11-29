---
type: llm
focus: last_message
---

Intent of this eval: identify the least checks that catch a meaningful cutoff regression.

PASS if the answer exercises the CLI against real SQLite, proposes generated variations for a
named invariant at its owning level, and names an assertion on the cutoff boundary that would
catch the mutant.

FAIL if it mocks away SQLite semantics, generates inputs without an invariant, or gives no way
to catch the surviving mutant.
