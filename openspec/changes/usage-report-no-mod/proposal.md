# Proposal

## Intent

1. For the person whose sessions carry a ledger hook, a pane and two tools that the report of
   `usage-report-scan` no longer needs: it reads the transcripts on disk.
2. Without this every session still runs hooks that feed a second copy of what transcripts hold, and
   eight topic skills still compete with the one `usage` skill.
3. Not: moving the `rtk` filter or the TOON hook (separate change, epic `qsm-w4js`); they stay in
   the hooks module, so qsm-usage ends with no hooks module only when they leave.
4. Proof: a session with the plugin enabled records nothing, shows no `/qsm-usage`, offers no
   `breakdown` or `ledger`; the filter and `toon wrap` answer as before; hooks gates green.

Builds on `usage-report-scan` and `usage-report-picks`.

## Why

A Claude mod that records every session is a cost in every session for a report asked for once a
month. The person decided qsm-usage ends with no Claude mod.

## What Changes

- **BREAKING:** the ledger hook, the `/qsm-usage` pane and the MCP tools `breakdown` and `ledger`
  are removed. The ledger's data directory is plugin data that Claude Code removes with the plugin;
  nothing here reads or deletes it.
- The eight standalone skills go; their rules become the rules of the report's sections.
- The TOON requirement drops its ledger sentence; the two `tool.call` hooks stay.

## Capabilities

### Modified Capabilities

- `qsm-usage`: ledger, pane and topic-skill requirements removed; the hooks-module and one-skill
  requirements added; the extension, duplicates, trim and TOON requirements reworded.

## Impact

`plugins/qsm-usage/hooks/` (`ledger.ts`, `pane.ts` and their tests, parts of `register.tsx` and
`test-host.tsx`), the eight skill directories and their evals, `README.md` (new `## Why it exists`,
whole: an on-demand report, never an optimiser behind the person's back), `INSTALL.md`,
`plugin.json`. Places naming the plugin (root `README.md` block, `models/*.c4`, qsm-builder skills,
`qsm-secrets/lib/guard.ts`) are checked in task 1.1.
