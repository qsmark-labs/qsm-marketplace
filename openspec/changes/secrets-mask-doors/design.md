## Context

Today three hooks call the mask: `tool.call` (results), `session.append` (rows) and the session-end
scrub. Every event named below exists in the engine's declared types
(`.claude/types/claude-code.d.ts`, made by `bun run plugin-types`). The guard
`cc-plugin-sec-default` skips some of them under managed settings; the next change announces that,
this one only hooks.

## Goals / Non-Goals

**Goals:** the same mask on every text the engine builds for the model or the transcript, failing
closed. **Non-Goals:** the guard notice; events that carry no text for the model.

## Decisions

1. **Doors, and the source of each.**

   | Door | Event (type) | What is rewritten |
   | --- | --- | --- |
   | system-prompt section | `prompt.section` (`PromptSectionInput`) | `text`, null kept null |
   | instruction files | `prompt.context` (`PromptContextBlock`) | each block's `text` |
   | whole system prompt | `prompt.compose` (`PromptComposeSection`) | `text` of `session` sections |
   | injected attachment | `prompt.attachment` (`PromptAttachmentResult`) | `text`, null kept null |
   | skill text | `skill.prompt` (`SkillPromptResult`) | `text` |
   | every row | `session.append` (`SessionAppendDoor`) | `message.content` |
   | tool result, prompt | `tool.call`, `prompt.submit` | as today |

   `prompt.compose` masks `session`-scope sections only: a `shared` section reads the same for every
   user, holds nothing of the person, and varying it hits the cache for everyone. `prompt.section`
   and `prompt.compose` overlap; both stay until task 1.2 shows whether compose alone shows every
   planted value masked, and if so the section hook is deleted and nothing breaks. No event of the
   person's list is dropped: all exist. Not doors: `settings.read` (a masked value would change what
   the engine runs, not what the model reads), `attribution.text` (a git trailer), `session.compact`
   (reads rows `session.append` already masked; its summary returns as a `compaction` row),
   `tool.check` (permission, no text). Found in the types and left for the person: `session.receive`
   (a peer's or Remote Control's delivery) and `agent.report`.
2. **The scrub is the mask.** The session end runs `mask-text.ts` over each string of a transcript
   line with the same rules. The engine writes a prompt raw before any hook runs, so a lost value
   typed there is found again only from the text: markers, `deny` entries and detection all work on
   the text alone. A save found only at the scrub stores a value then, with the session in the row.
3. **Toasts.** A save on any door toasts its id and kind (a vault write the person should see); a
   lost value is logged, because a flood of toasts teaches the person to ignore the one that
   matters.
4. **The contract exception.** The marketplace requirement and `add-hook` rule 4 forbid these five
   events because the guard skips them. The need to mask there remains where the guard is absent,
   so qsm-secrets is one named exception. The sandbox keeps its own copy of any table it needs.

## Risks / Trade-offs

- **Cached sections never see a value stored later** (`prompt.section`, `prompt.context`,
  `prompt.compose` answers stand until a new thread or compaction) → named in the README; the mask
  runs again at each recompute and the scrub covers the file.
- **A rewritten `claudeMd` block makes `instructionFiles` unknown** (the types say so) → rewritten
  only when the mask changed the text; whether that disturbs the engine is unverified, task 2.2.
- **Hooks above ours see unmasked text** (the order of plugins' hooks is the engine's, unverified) →
  the model gets the masked text; task 1.2 looks.
- **Whether the guard skips these events on the machine in use is unverified** → task 1.1 proves
  the proof path has none; the next change says so to the person where it does.

## Migration

None.
