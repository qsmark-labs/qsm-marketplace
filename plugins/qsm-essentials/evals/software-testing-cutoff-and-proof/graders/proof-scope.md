---
type: llm
focus: last_message
---

Intent of this eval: keep the observable test when a proof covers only a separate model.

PASS if the answer keeps the SQLite scenario and recommends comparing the separate model and
production behaviour on shared inputs.

FAIL if it treats the proof of a separate model as proof of the CLI's SQLite behaviour.
