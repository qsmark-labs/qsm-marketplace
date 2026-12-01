# Proposal

## Intent

1. For the person who uses Claude Code daily and cannot say how: what agents do for them most, what
   they do wrong and why, what fills the context, which instructions disagree.
2. Today a ledger hook records only what ran since its install, and a four-stage walkthrough edits
   files before the person sees the whole picture. Without this they guess or read transcripts.
3. Not: a live panel, a billing tool, a Claude mod, an optimiser that changes anything unpicked,
   moving the `rtk` filter or the TOON hook (own change, epic `qsm-w4js`).
4. Exists: Claude Code's own session cost view; no judgement against the person's own instructions.
5. Proof: a real run on this machine's transcripts writes `report.html` with shares, flags, history.

This is the first of three changes: `usage-report-scan` (this), then `usage-report-picks` (serve,
picks, acting on them), then `usage-report-no-mod` (the ledger, pane and tools go). Each stands
alone.

## Why

One page showing numbers and reasons together lets the person judge their setup at once. The
transcripts on disk already hold every session, so no hook is needed to feed it.

## What Changes

- On request only, the `usage` skill asks for the sections, depth, window, what to tell, anything
  specific, and whether to recommend plugins (and from which marketplaces); it writes
  `request.json`.
- New `qsm-usage scan`: reads transcripts, settings keys, instruction files and plugins; writes
  `numbers.json` with each part's tokens, share, flag and history ratio, plus candidate lists.
- Agents read the candidates (models named by depth); `report` renders `report.html` from findings.
- The four-stage walkthrough is replaced by the report run. The plugin recommendations themselves
  arrive with picking, in `usage-report-picks`.

## Capabilities

### Modified Capabilities

- `qsm-usage`: new request, scan, sections, share, history, disk-source and judgement requirements;
  the findings format, saving, harvested-data, tools and CLI requirements change to match.

## Impact

`plugins/qsm-usage/`: new `lib/` (transcripts, numbers, thresholds, history, sections), `scripts/`
(`scan`, `report`), `qsm.json`, `skills/usage`, `agents/usage-reader.md`, `evals`, docs. Root `lib/`
only; no new dependency.

## Critiques

- **Devil's advocate.** History reaches only as far back as Claude Code keeps transcripts. The
  report names the earliest session and says `no baseline` rather than invent one.
- **Scope sniper.** Thirteen sections: the person picks which run, none runs unpicked.
