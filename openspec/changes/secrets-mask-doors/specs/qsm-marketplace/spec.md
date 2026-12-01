## MODIFIED Requirements

### Requirement: Every hook is a function hook, and a classic hook is a measured exception

A plugin's hooks SHALL be function hooks in `hooks/register.tsx`, on `tool.call`,
`session.start`, `session.end`, `prompt.submit` or `session.append`. They SHALL NOT use `classic.*`,
`prompt.section`, `prompt.context`, `prompt.attachment`, `prompt.compose`, `skill.prompt`,
`attribution.text`, `session.compact` or `settings.read`, with one exception: `qsm-secrets` SHALL
hook `prompt.section`, `prompt.context`, `prompt.compose`, `prompt.attachment` and `skill.prompt`,
because its mask is only as good as its doors. Under managed settings (or an
organization plan) the engine's `cc-plugin-sec-default` seats outermost and passes a user-tier
plugin over on each of those events, and on `session.append` rows of the doors `attachment`,
`hook-context` and `compaction`. A plugin may register `session.append` without a door filter, but
it SHALL NOT rely on seeing a row of those three doors, because under `cc-plugin-sec-default` such a
row never reaches it. The passing over is observed on the machine through the engine's own notices,
for example `qsm-secrets: its session.append hook was skipped. "cc-plugin-sec-default" runs first
and sent the event on past it.`, and the same for `prompt.attachment` and `skill.prompt` of
`qsm-usage`; the managed settings come from the organization as remote settings
(`~/.claude/remote-settings.json`), not from `/etc/claude-code`. A Bash guard SHALL
be a `tool.call` hook that answers `{ deny }`. A classic command hook SHALL exist only for
an event the engine has no function event for, and its source `hooks/<name>.ts` SHALL open
with a comment `classic: <event> has no function event`. Four exist: `qsm-langdev`
`gate-hook` (SubagentStop) and `qsm-worktrunk` `worktree-create`, `worktree-remove` and
`notification-marker`. The gate SHALL print every classic hook and fail on one without the
comment.

#### Scenario: a classic hook without a reason fails the gate

- **WHEN** a plugin's `hooks.json` declares a classic hook whose source lacks the `classic:` comment
- **THEN** the gate fails naming the plugin and the hook

#### Scenario: a migrated guard denies what the classic guard denied

- **WHEN** a migrated guard sees a command its classic form denied
- **THEN** it answers `{ deny }` with the same reason text
