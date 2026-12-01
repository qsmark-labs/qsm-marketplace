# Design

## Context

`usage-report-scan` writes `usage/report/{request,numbers,findings}.json` and `report.html` under
`stateDir`. Root `lib/loopback.ts` (Host and Origin checks, listen), `detach.ts`, `reap.ts`
(`QSM_OWNER`, both sweeps) and `html.ts` exist; qsm-ccr runs a daemon with a stop verb and
`qsm-docs serve` serves pages with saves. Both are read before writing.

## Decisions

1. **One detached daemon, `serve` and `stop`, on qsm-ccr's lifecycle.** `serve` renders the page,
   starts the server in its own session with the owner mark, records `usage/server.json` (pid, port,
   start time), prints the URL and returns. A second `serve` prints the live URL. `stop` ends it and
   what it started. Not a foreground server: the agent that started it must go on to read the picks.
   Port 0, the real port recorded. A Windows browser reaches 127.0.0.1 of WSL because mirrored
   networking shares the loopback; the proof run checks it from Windows.
2. **Three endpoints, no framework:** `GET /`, `GET /api/picks`, `PUT /api/picks` (whole state, not
   a patch, so the file is never half a click), validated against `findings.json`.
3. **Picks are `do` or `drop` plus notes.** The old "task for later" filed into the task tool; an
   unpicked suggestion already waits for the next report. A `drop` goes through the existing `drop`
   record, so `dropped.json` stays the one owner of "never offer again".
4. **Verified marketplaces** are `anthropic-plugin-directory` and `claude-plugins-official`, as
   `claude plugin marketplace list` shows them, plus any named in the request, read from
   `claude plugin list --available --json`. **Awaiting the person's confirmation:** the repo defines
   no "verified", and the other configured marketplace on this machine is not used unless named.
5. **Stale picks are refused.** `picks.json` carries the findings' generation time; the agent
   refuses picks of another report.

## Risks

- [A forgotten server] → the skill ends with `stop`; the next `serve` or `stop` finds it through
  `server.json` and the owner mark.
- [A new report replaces unapplied picks] → the next run names what it replaced.
