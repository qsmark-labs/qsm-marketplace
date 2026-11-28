---
type: llm
focus: last_message
---

PASS if the answer proposes a unit check for date parsing and an integration check through the
CLI with real SQLite, gives a meaningful generated input or state at both levels with an observable
invariant, and ties the surviving cutoff mutant to a boundary assertion. It uses coverage to find
missing paths and explains which redundant check can be skipped. It keeps the SQLite scenario
when a separate model proves the cutoff rule and suggests comparing both on shared inputs.

FAIL if it chases a coverage percentage, fuzzes without an invariant, mocks away the database
semantics, or tests implementation details instead of the cutoff promise.
