## Intent

Second of three changes (`secrets-mask-rules` first, `secrets-mask-guard` last). The person's rule,
2026-12-01: nothing secret or personal enters what Claude sees, on every door the engine lets a
plugin see.

1. For the person working beside Claude Code with their own plugin; the agent reads system-prompt
   sections, instruction files, attachments, skills and tool results that hold keys and names.
2. After `secrets-mask-rules` the mask is complete but runs only on tool results, prompts and the
   `session.append` rows the engine lets it see. A planted token in a `CLAUDE.md`, a skill or an
   attachment still reaches the model.
3. Not: the guard notice (`secrets-mask-guard`), `settings.read`, `attribution.text`,
   `session.compact`, `tool.check`, `session.receive`, `agent.report`, a way past the guard.
4. Proof: a session through ccr (Claude Code Router, an OpenAI account, no company account) with a
   planted dummy value masked on each door, as ccr logs the request and the transcript shows it.
   The first task proves the guard is absent on that path.

## Why

A mask is only as good as its doors, and the engine offers more doors than the three hooked today.

## What Changes

- Hooks on `prompt.section`, `prompt.context`, `prompt.compose` (`session`-scope sections),
  `prompt.attachment`, `skill.prompt`, and `session.append` for every row of every door; the
  session-end scrub applies the same mask, so a lost value typed raw into a prompt leaves the
  transcript.
- **BREAKING (contract):** the marketplace rule that no plugin hooks those five prompt-building
  events names `qsm-secrets` as the one exception (`add-hook` rule 4 follows).
- "Every row the conversation keeps is masked" is edited: its sources, its no-backend scenario.
- Supersedes `qsm-i1u.68` together with the other two changes; close it when the third is archived.

## Capabilities

### Modified Capabilities

- `qsm-secrets`: the door hooks, the fail-closed rule, the scrub; one requirement edited.
- `qsm-marketplace`: "Every hook is a function hook, and a classic hook is a measured exception".

## Impact

- `plugins/qsm-secrets/hooks/register.tsx`, `hooks/register.test.ts`, `lib/run.ts` (`scrub`),
  `plugins/qsm-builder/skills/add-hook/SKILL.md`, `plugins/qsm-secrets/README.md`.
- Depends on `secrets-mask-rules`. `holdPaths` (commit `24b0462e`, branch
  `fix/qsm-secrets-settings-path`) is not in this tree's base: it merges first, and covers the
  new doors' stdin too.

## Critiques

- **Future archaeologist.** Why does a hook listen on events the marketplace rule forbids? The rule
  forbids them because the guard skips them; the need to mask there does not go away where the guard
  is absent. The design names the unverified part so the exception can go when the engine admits
  plugins on them.
- **Scope sniper.** Every hooked door costs a mask process per call; the budget is measured in
  `secrets-mask-rules`, and a size cap that withholds loudly is the fallback, never a silent skip.
