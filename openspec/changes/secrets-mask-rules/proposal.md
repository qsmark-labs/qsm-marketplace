## Intent

Held here until the task tool opens again, then moved to the epic beside `secrets-recall-detection`
and `secrets-vault-review`. The person's rule, 2026-12-01: nothing secret or personal enters what
Claude sees. This is the first of three changes (`secrets-mask-rules`, `secrets-mask-doors`,
`secrets-mask-guard`); it makes the mask itself complete, the next two widen where it runs.

1. For the person who works beside Claude Code with their own plugin, and whose agent reads text
   that holds keys, names and personal data the person never typed into a prompt.
2. Today the mask knows one source (stored values). A token in a file, a name the model must never
   learn and a paragraph the person wants hidden reach the model and the transcript.
3. Not: new doors (`secrets-mask-doors`), the guard notice (`secrets-mask-guard`), key management
   (`qsm-ppo`), new detection rules (`secrets-recall-detection`), a way past the organization guard.

## Why

One source leaves the others open, and the person has no choice between keeping a recoverable copy
of a value and losing it for good.

## What Changes

- Four sources are masked: stored values, detected possible secrets (on every door the mask runs
  on), text marked `$$- text -$$`, and the vault namespace `deny` (the denylist).
- Two actions: **save** (`{{secret:<id>}}`, value in the vault) and **lose** (`{{lost:<kind>}}`,
  never stored). Rules choose, the most granular winning: item over kind over default.
- Item rules are looked up through an HMAC of the value in `rules.json`; verbs `rules` and `rule`;
  the review pane's `l` key.

## Capabilities

### Modified Capabilities

- `qsm-secrets`: new requirements for the sources, the actions, the rules, the verbs and the pane
  key. "Every row the conversation keeps is masked" is edited by `secrets-mask-doors`, which
  also fixes its no-backend wording; until then the new requirement on no backend wins.

## Impact

- `plugins/qsm-secrets/lib/` (`mask-text.ts`, `rules.ts`, `run.ts`), `scripts/cli.ts`, `qsm.json`
  (two verbs, two flags), `hooks/review.tsx`, the generated noun, `USAGE.md`, `README.md`.
- Depends on `secrets-recall-detection` (span kinds) and `secrets-vault-review` (index, pane).

## Critiques

- **Devil's advocate.** Saving by default writes a vault entry for every detected string on every
  door, each then masked as a substring everywhere. Kept: a miss is permanent, a false positive
  costs two keys; kind rules and `l` are the relief, the toast names each entry.
- **Devil's advocate.** Lose cannot be undone. Kept: that is what lose means; a `save` rule per
  kind reverses the default.
