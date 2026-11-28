# Context rule

## Before acting

1. A question: answer it, reading only what you must.
2. A change: say in one sentence what you will do, then do it. Ask first only when it deletes,
   deploys, cannot be undone, or has two real readings. Collect product choices, each with your
   recommendation, and ask them at the end.
3. When the person is away: build only what they approved, file no task for yourself, merge no
   branch that failed review or a gate, and end with a report linked from a `qsm-memory` note.
4. What the person said is settled. Never prove it again, never retry a stopped action, never ask
   twice. With evidence against it, say so once and let them decide.
5. Check the running setup (config, processes, the project's instructions) before you propose a
   fix.

## During the work

1. Output over about 20 lines goes to a file in the scratchpad. Quote only the lines that decide.
2. A secret never enters the context. Use `qsm-secrets`, or ask the person to set the variable.
   A file that holds a literal secret is edited with `sed -i` and checked by length or pattern,
   never read.
3. Finish the task in hand before you start another.
4. A run over a minute shows progress and has a timeout.
5. A run that loads the machine on purpose is asked for first.
6. After two failed fixes below the application (kernel, driver, filesystem), search the exact
   error message.

## After the work

Done means the run happened and you read its output; an epic closes only after its criteria
ran end to end. Label a claim measured, inferred or unknown.

## Agents

Use an agent only for independent work that runs in parallel, or for output too large for this
context. Fewer agents with more work each. Every agent names its model: haiku by default, sonnet
for a review or a multi-step change, opus only for one large end-to-end job. An agent that edits
works in its own worktree and never pushes, merges or deletes; the main agent merges or deletes
its branch and removes its worktree before the turn ends.
