## 1. Server and picks

- [ ] 1.1 `serve`, `stop`, `picks`: loopback server, `server.json`, owner mark and both sweeps, the
      endpoints, validation, the page controls. Owns: `plugins/qsm-usage/lib/{serve,picks}.ts`,
      `scripts/{serve,picks}.ts`, `scripts/cli.ts`, `qsm.json`, `lib/report.ts`. Proof on the
      compiled binary: `serve` prints a URL and returns; a second `serve` prints the same URL and
      `ps` shows one server; a valid `PUT` lands in `picks.json` and `qsm-usage picks` prints it; an
      unknown id answers with the field and leaves the file; `kill -9` then `serve` removes
      `server.json`, names it, starts afresh; `stop` leaves no process with the owner mark (`/proc`
      scan), a second `stop` says nothing ran; the page opened as a file shows disabled controls.
      The lifecycle test fails by name on a leftover process.

## 2. The agent acts, and recommends

- [ ] 2.1 The skill's second half: read `picks`, refuse another report's picks, carry out only `do`
      picks, confirm a permission rule on its own, list changes with undo, `stop`. Owns:
      `skills/usage/SKILL.md`, `evals/usage-picks`. Proof: the whole path on this machine: `serve`,
      a pick and a note clicked in the browser (Windows by the owner; Playwright for the automated
      check), the file written, the agent carries out that one pick and no other, `stop`, no
      process left. Blocks: 1.1.
- [ ] 2.2 Plugin recommendations. Owns: `lib/recommend.ts`, `skills/usage/SKILL.md`. Proof: with
      recommendations on and nothing named, every plugin suggestion comes from the two verified
      marketplaces; naming this machine's third one adds its plugins; nothing installs before a
      pick. Blocks: 2.1.
- [ ] 2.3 Docs: `USAGE.md` (`serve`, `stop`, `picks`), README. Proof: `bun run validate` green.
      Blocks: 2.2.

## Steps for the owner (2.1 live)

1. Run "review my Claude Code usage", open the URL in the Windows browser, pick one suggestion.
2. Say you are done: only that one changes, and `ps` shows no `qsm-usage` server after.
