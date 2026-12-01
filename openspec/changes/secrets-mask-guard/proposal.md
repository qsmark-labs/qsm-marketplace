## Intent

Third of three changes (`secrets-mask-rules`, `secrets-mask-doors`, then this). The person's rule,
2026-12-01: nothing secret or personal enters what Claude sees; where the engine's organization
guard `cc-plugin-sec-default` skips a door, the plugin does the rest and says what is uncovered.

1. For the person on a machine with managed settings, or in a Team or Enterprise organization.
2. Today the skip is visible only as an engine notice per event; the person is never told which
   doors the mask does not cover, so a masked-looking session is not one.
3. Not: any way past the guard, asking the organization's admin for anything, masking a door the
   guard skips.
4. Proof: the engine half through `claude plugin test` with a policy layer in the settings, since
   the guard cannot be seated on the ccr path. The real half waits for a guarded machine.

## Why

A mask that silently stops on some doors is worse than one that says where it stops.

## What Changes

- Where the settings hold a policy layer, one toast and one log line per session name the uncovered
  doors, each marked measured or unverified; every allowed door is masked as without the guard.
- The plugin calls nothing to get past the guard; the `holdPaths` placeholder for a settings path
  in stdin stays.
- Supersedes `qsm-i1u.68` with the two changes before it: its "make the state loud" half is this
  notice. Close it when this change is archived.

## Capabilities

### Modified Capabilities

- `qsm-secrets`: three new requirements on the guard.

## Impact

- `plugins/qsm-secrets/hooks/doors.ts` (new), `hooks/register.tsx`, `hooks/register.test.ts`,
  `README.md`. Depends on `secrets-mask-doors`.

## Critiques

- **Devil's advocate.** The notice lists doors the table holds, not doors the engine skipped now: a
  hook the engine skips cannot see that it was skipped. Kept: the list says "unverified" for what it
  did not measure.
- **Scope sniper.** No per-turn re-check and no retry: one notice, then carry on.
