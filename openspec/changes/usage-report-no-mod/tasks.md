## 1. Check, then remove

- [ ] 1.1 Find every caller of what goes: `$.usage.*`, `/qsm-usage`, `breakdown`, `ledger`, the
      eight skill names. Owns: no edit. Proof: `grep -rn` over the marketplace (root `README.md`
      block, `models/marketplace.c4`, `plugins/qsm-builder/skills/add-hook`, `add-tool`,
      `plugins/qsm-secrets/lib/guard.ts`, `plugins/qsm-setup/scripts/cli.ts`); each hit marked
      "stays" or "task 2.1 edits it".
- [ ] 1.2 Remove the ledger, pane, two tools, eight skills and their evals; keep the two `tool.call`
      hooks and their tests. Owns: `plugins/qsm-usage/hooks/{ledger,pane}.ts` and tests,
      `hooks/register.tsx`, `hooks/test-host.tsx`, the eight `skills/*` and `evals/*`. Proof:
      `bun run typecheck-hooks`, `bun run test:hooks`, `claude plugin validate` green; a session
      with the plugin enabled writes nothing under its data directory and shows no `/qsm-usage`;
      `qsm-usage filter` and `toon wrap` answer as before. Blocks: 1.1.

## 2. Documents

- [ ] 2.1 README opens with the new `## Why it exists` whole (five sentences at most), table,
      install, use, caveats (the filter hooks stay); `INSTALL.md`; `plugin.json` description and
      keywords; the hits from 1.1. Owns: `plugins/qsm-usage/{README,INSTALL}.md`,
      `.claude-plugin/plugin.json`, root `README.md` block. Proof: `bun run validate` green
      (why-it-exists gate, generated block). Blocks: 1.2.

## 3. Gates

- [ ] 3.1 `bun run validate`, lint, typecheck, `bun test ./ ./.gates`, `test:hooks`,
      `bun run eval qsm-usage`. Blocks: 2.1.
