# Design

## Context

After the first two changes the report works without the hooks module. The module still holds the
ledger, the pane, the two tools and two `tool.call` hooks (`rtk` filter, TOON wrap).

## Decisions

1. **Remove, do not stub.** `hooks/ledger.ts`, `pane.ts` and their tests, the pane command and the
   two tools in `register.tsx`, and the eight skills with their evals go. Nothing replaces them; git
   holds the old code.
2. **The two `tool.call` hooks stay and the module shrinks to them.** They are not usage analysis
   but a separate change moves them (epic `qsm-w4js` decides where), so this change only records
   that they leave; the README says qsm-usage keeps a hooks module until then.
3. **The TOON hook records nothing.** A saving is visible to the report only as the converted text
   the transcripts hold, because the ledger it fed is gone.
4. **The old ledger store is left alone.** It is plugin data Claude Code removes with the plugin;
   deleting data the tool made but the person may still want is not this change's call.

## Risks

- [Another place calls `$.usage.*` or the removed tools] → task 1.1 greps before anything is
  deleted.
- [The README promise "no hooks module" is not yet true] → the README states the two hooks remain.
