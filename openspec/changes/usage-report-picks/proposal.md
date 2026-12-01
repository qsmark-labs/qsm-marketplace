# Proposal

## Intent

1. For the person reading the report from `usage-report-scan`: they must be able to answer in place
   (pick, drop, note) and have the agent do only that.
2. Without it the report is read-only and every change is a new conversation. Not: any change made
   without a pick, a live panel, a Claude mod.
3. Exists: the report file of `usage-report-scan`, which can be opened but not answered.
4. Proof: a pick clicked in a browser (Windows side included) lands in `picks.json`, the agent reads
   it and carries out only that pick, `stop` leaves no process.

Builds on `usage-report-scan`; `usage-report-no-mod` follows.

## Why

The person decides what changes. A click and a note beside the evidence is faster and safer than a
line typed in a terminal, and a saved file is something the agent can obey exactly.

## What Changes

- `qsm-usage serve` serves the report on 127.0.0.1 (a Windows browser reaches it under WSL mirrored
  networking); `stop` ends it; both follow the cleanup rule (`QSM_OWNER`, `lib/reap.ts`).
- The page's controls save the whole state to `picks.json`; `qsm-usage picks` reads it validated.
- The `usage` skill carries out only `do` picks of the current report, confirms permission rules on
  their own, lists every change with its undo, then runs `stop`.
- Plugin recommendations from verified marketplaces or ones the person names, installed only on
  pick.
- The old three-pick plan ("task for later" in the task tool) is removed.

## Capabilities

### Modified Capabilities

- `qsm-usage`: serve, stop, picks, controls, acting and recommendation requirements; the undo and
  CLI requirements change to match.

## Impact

`plugins/qsm-usage/`: `lib/{serve,picks}.ts`, `scripts/{serve,picks}.ts`, `scripts/cli.ts`,
`qsm.json`, `skills/usage`, `evals/usage-picks`, docs. Root `lib/loopback.ts`, `detach.ts`,
`reap.ts`, `html.ts`.

## Critiques

- **Devil's advocate.** A server for one click is heavier than a terminal question. The person
  decided: the report is read, not answered in a line.
- **Scope sniper.** Picks are `do` or `drop` plus notes; no undo button, the agent lists the undo.
