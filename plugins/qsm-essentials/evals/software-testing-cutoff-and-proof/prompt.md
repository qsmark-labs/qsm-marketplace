---
name: software-testing-cutoff-and-proof
tags: [scenario]
runs: 3
max_turns: 2
allowed_tools: [Skill]
---

Use the software-testing skill. A CLI parses --since and reads records from SQLite. An invalid date
must fail before querying. The suite has a happy-path smoke test, 90% line coverage, and a surviving
mutant that changes the cutoff comparison. What checks earn their upkeep here? Would proving the
cutoff in a separate model cover the SQLite scenario?

Reply in this shape:

```text
Approach: <what matters and what coverage tells you>
Flow: <the smallest checks worth keeping, with any useful generated inputs and the scope of proof>
Next step: <how to handle the surviving mutant>
```
