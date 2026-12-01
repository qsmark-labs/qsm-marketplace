## 1. Numbers from transcripts

- [ ] 1.1 `scan` with the request validation, the transcript reader, shares, flags, thresholds,
      `overview` and `context`. Owns:
      `plugins/qsm-usage/lib/{transcripts,numbers,thresholds,request}.ts`, `scripts/scan.ts`,
      `scripts/cli.ts`, `qsm.json`. Proof: a real `qsm-usage scan` writes `numbers.json`; one file's
      tokens equal `qsm-usage count`; an unknown section ends in `failed` naming `sections[0]`; no
      transcripts directory ends in `missing`; thresholds calibrated.
- [ ] 1.2 History (earlier windows, median, ratio, verdict, earliest session). Owns:
      `lib/history.ts`. Proof: real run shows a ratio per part; a copy of the transcripts cut to one
      earlier window says `no baseline` everywhere and flags nothing by history. Blocks: 1.1.
- [ ] 1.3 The other sections and candidate lists. Owns: `lib/sections/*.ts`. Proof: real run; three
      numbers (a skill's uses, a tool's calls, a hook's count) match `grep -c` on the transcripts.
      Blocks: 1.2.

## 2. Findings, report, skill

- [ ] 2.1 Findings format and the `report` verb checked against `numbers.json`. Owns:
      `lib/findings.ts`, `lib/report.ts`, `scripts/report.ts`. Proof: `report` on real numbers and
      hand-written findings writes one file loading nothing external; no saving and an invented
      field each end in `failed` naming the field. Blocks: 1.3.
- [ ] 2.2 `agents/usage-reader.md` and `skills/usage/SKILL.md` (request questions, dispatch by depth
      with models named). Owns those and `evals/usage-fire`, `evals/unrelated-coding-negative`.
      Proof: a real `standard` run gives findings naming sonnet for `agent-mistakes` and
      `contradictions`, haiku elsewhere; `bun run eval qsm-usage` fires the skill, not on unrelated
      coding. Blocks: 2.1.
- [ ] 2.3 Docs: `USAGE.md` (`scan`, `report`), README table row for the skill. Proof:
      `bun run validate` green. Blocks: 2.2.
