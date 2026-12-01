## Context

Measured by the engine's skip notices (recorded in the spec and in `qsm-i1u.68`): `session.append`
rows of the doors `attachment`, `hook-context`, `compaction`, `prompt.attachment`, `skill.prompt`,
`session.compact` and `tool.check` are skipped under `cc-plugin-sec-default`. Read from the 2.1.307
binary, unverified on 2.1.332: `prompt.section`, `prompt.context`, `prompt.compose`,
`settings.read`, `attribution.text`.

## Goals / Non-Goals

**Goals:** one honest statement per session of what the mask does not cover. **Non-Goals:** evading
the guard, re-checking per turn.

## Decisions

1. **The seat is a policy layer.** At `session.start` the hook reads
   `$.settings.read({ source: "policy" })`; a non-empty layer means the guard is seated (the types
   call `policy` "the managed settings, every managed tier merged"). Unverified: that a Team or
   Enterprise organization's remote settings surface as a policy layer, and that a layer always
   means these events are skipped.
2. **The list is a table, not an observation.** A hook the engine skips cannot see that it was
   skipped, so the notice lists the doors of the table above, marked measured or from the binary,
   and says "may be uncovered" only for the second kind. The table is a constant in `hooks/doors.ts`
   (a sandbox copy, as `registerMask` keeps its own).
3. **Once per session.** One toast and one log line, the flag held in the session's state so a
   reload of the module cannot repeat it.
4. **No evasion.** Nothing is called to avoid the guard. Its refusal of a `$.process.run` whose
   stdin names a Claude Code settings file stays handled by `holdPaths` (`24b0462e`).

## Risks / Trade-offs

- **The probe may be wrong** (a layer without the guard, or the guard without a layer) → the notice
  says "may" for what it did not measure, and the README names the unverified part.
- **The real guard cannot be seated here** → the proof is the engine half; the real half is a step
  for the owner on a guarded machine.

## Migration

None.
