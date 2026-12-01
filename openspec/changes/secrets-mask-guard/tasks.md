## 1. The notice

- [ ] 1.1 `plugins/qsm-secrets/hooks/doors.ts` (the table: door, measured or from the binary) and
      the `session.start` probe of the policy layer with the once-per-session toast and log line,
      the flag in the session's state; `hooks/register.tsx`, `hooks/register.test.ts`. Proof:
      `claude plugin test` with a `settings.read` hook answering a policy layer: one toast and one
      log line naming the doors with their basis, none on a second turn; with an empty layer, none;
      a text naming a settings path still reaches the mask with the path put back. Blocks:
      `secrets-mask-doors` applied.

## 2. Docs and gates

- [ ] 2.1 `README.md` caveat: what the guard skips, measured against unverified, and that the real
      half of the proof waits for a guarded machine. Proof: `bun run validate`, `lint`, `typecheck`,
      `bun test --parallel ./ ./.gates`, `bun run test:hooks`. Blocks: 1.1.

## Workflow follow-up

- On archive of this change, close `qsm-i1u.68` (superseded by the three changes).
- Step for the owner: on a machine with managed settings, start a session; one toast names the
  uncovered doors.
