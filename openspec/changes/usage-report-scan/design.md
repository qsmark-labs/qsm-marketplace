# Design

## Context

qsm-usage has a ledger hooks module, eight skills and measuring verbs (`count`, `toon`, `filter`,
`report`, `drop`, `dropped`, `doctor`). See proposal.md for why; root `lib/` (`paths.ts`, `html.ts`,
`fs.ts`) already gives paths and page writing.

## Decisions

1. **The CLI computes every number; an agent reads only what needs reading.** `scan` writes
   `numbers.json`. Sections of numbers: `overview`, `context`, `unused`, `hooks`, `permissions`, the
   counting half of `tools`. Judged: `agents`, `agent-wins`, `agent-mistakes`, `contradictions`,
   `duplicates`, `claude-md`, `habits`, each fed a short candidate list, never 400 transcripts. A
   model's count differs between runs, so the person could not trust a share.
2. **Models by depth.** `numbers`: none. `standard`: haiku reads; sonnet for `agent-mistakes`,
   `contradictions`, `agents`, because a why or a conflict needs the stronger tier. `deep`: sonnet
   everywhere, a window twice as long. One agent file, `usage-reader`, takes a section and its
   candidates; the skill sets the model and dispatches readers in one message.
3. **Thresholds are one table, printed beside each flag**: 5% of resident context per extension or
   file, 15% per category, 25% of window tokens per tool. Starting values, calibrated on the first
   real run, then fixed in `lib/thresholds.ts`.
4. **History is recomputed from transcripts, never stored.** Window (default 30 days) against the
   median of up to four earlier windows; `above norm` at ratio 1.5, `no baseline` under two windows.
   A snapshot would be a second source needing a writer (a hook); the cost is the stated limit.
5. **Files under `<stateDir>/usage/report/`** (`stateDir` of `lib/paths.ts`): `request.json`,
   `numbers.json`, `findings.json`, `report.html`; the next run replaces them and names that.

## Risks

- [Transcripts miss what the ledger saw] → the report states its limits.
- [An agent obeys text in a transcript] → data in a fence, findings only, `report` refuses unknown
  fields.
- [Thresholds are guesses] → calibrated on the proof run and printed.

## Open Questions

- Whether `claude plugin details` is fast enough for every plugin in one scan (task 1.2).
