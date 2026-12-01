## 1. Rules and the one mask

- [ ] 1.1 `plugins/qsm-secrets/lib/rules.ts`: `rules.json` (atomic write under the capture index's
      lock), the shape check, the HMAC key in the vault, the lookup map; the `rules` and `rule`
      verbs in `scripts/cli.ts`, `qsm.json`, the generated noun, `USAGE.md`. Proof: the compiled
      bin on the real vault in a sandbox data directory: `rule --kind pem-block lose`, `rule --id
      cap_<hex> lose` on a real capture (entry and row gone), a hand-set key answers `blocked`,
      `--kind vault` answers `usage`, a grep of `rules.json` for the value and its SHA-256 finds
      nothing. Blocks: `secrets-recall-detection` and `secrets-vault-review` applied.
- [ ] 1.2 `plugins/qsm-secrets/lib/mask-text.ts`: the four sources, the claim order, the actions
      and defaults, `{{lost:<kind>}}`, whole-word `deny` values, the unclosed marker; `mask --all`
      and `capture` call it. Proof: the compiled bin on a text with a planted dummy token, a marker,
      a `deny` entry and a placeholder, as the scenarios say; the vault and index hold what a save
      should and nothing for a lost value; `bun test plugins/qsm-secrets/lib/capture.test.ts` stays
      green; timings of `mask --all` on 4 KB, 100 KB and 1 MB written here. Blocks: 1.1.

## 2. The pane

- [ ] 2.1 `plugins/qsm-secrets/hooks/review.tsx` takes `l` with the arm of `d` and runs `rule --id
      <id> lose`; a failure keeps the row with its code. Proof: `claude plugin test` drives `ui.key`
      for `l` `y`, `l` then down, and a failed `rule`; then the live key presses (steps below).
      Blocks: 1.2.

## 3. Docs and gates

- [ ] 3.1 `README.md` and `USAGE.md`: sources, markers, the `deny` namespace against the content
      denylist, the verbs, the two actions and the price of lose. Proof: `bun run validate`,
      `lint`, `typecheck`, `bun test --parallel ./ ./.gates`, `bun run test:hooks`, all green but
      the known flaky qsm-ccr port test. Blocks: 2.1.

## Steps for the owner (2.1 live)

In a fresh interactive session paste a throwaway certificate, open `/qsm-secrets-review`, press `l`
then `y` on its row, then run `qsm-secrets rules`: one item rule, and `qsm-secrets list --folder
capture` no longer names the id.
