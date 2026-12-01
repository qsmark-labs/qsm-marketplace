## 1. Prove the instrument first

- [ ] 1.1 The proof path has no guard. Start a session through ccr (an OpenAI account, no company
      account) with a throwaway hooks module, kept outside the repository, that logs one line on
      each of `prompt.section`, `prompt.context`, `prompt.compose`, `prompt.attachment`,
      `skill.prompt`, `session.append` and `tool.call`. Proof: one real turn that reads a file,
      expands a skill and mentions a file with `@`; every event logs and no "its `<event>` hook was
      skipped" notice appears. A skipped event means stop and ask the person. Blocks:
      `secrets-mask-rules` applied, `holdPaths` (`24b0462e`) in the base.
- [ ] 1.2 What each hook sees. Same session: does `prompt.compose` see the sections
      `prompt.section` answered, and does an earlier plugin's hook see text before ours? Proof: two
      log lines per section with the text length each hook saw. Decides whether `prompt.section`
      stays. Blocks: 1.1.

## 2. The doors, one real run each

Each line is proved in a ccr session with a planted dummy value that is no real credential, shown
masked in the request as ccr logs it and in the transcript. Hooks are in
`plugins/qsm-secrets/hooks/register.tsx`, tests in `hooks/register.test.ts`, stdin through
`holdPaths`.

- [ ] 2.1 `prompt.section` and `prompt.compose`: dummy in the memory section's source. Proof: the
      request holds the placeholder. Blocks: 1.2.
- [ ] 2.2 `prompt.context`: dummy in a loaded `CLAUDE.md`. Proof: the block holds the placeholder
      and `/context` still names the instruction files, or the effect is written here. Blocks: 1.1.
- [ ] 2.3 `prompt.attachment` and `skill.prompt`: dummy in a file mentioned with `@` and in a
      throwaway skill. Proof: both reach the model masked. Blocks: 1.1.
- [ ] 2.4 `session.append` for every door, `hook-context` and `compaction` included: dummy in a
      settings hook's added context and in a conversation that is then compacted. Proof: rows and
      transcript hold the placeholder. Blocks: 1.1.
- [ ] 2.5 Scrub: `scrub` calls `mask-text.ts` per string. Proof: a session whose prompt held
      `$$- <planted dummy name> -$$` ends; the transcript holds `{{lost:marker}}`, structural fields
      byte for byte. Blocks: 1.1.

## 3. The contract and the docs

- [ ] 3.1 `plugins/qsm-builder/skills/add-hook/SKILL.md` rule 4 names qsm-secrets as the exception
      with the reason; the README names the cached-section limit. Proof: `bun run validate`,
      `lint`, `typecheck`, `bun test --parallel ./ ./.gates`, `bun run test:hooks`; `grep` finds no
      other plugin on those events. Blocks: 2.1 to 2.5.
