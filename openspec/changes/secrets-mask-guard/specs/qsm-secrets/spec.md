## ADDED Requirements

### Requirement: Under the organization guard the allowed doors are masked

Where the guard `cc-plugin-sec-default` is seated, which is where the settings hold a policy layer
(a Team or Enterprise organization's remote settings counting, unverified), the plugin SHALL mask
every door the guard lets it see and SHALL say once per session, by a toast and a log line, which
doors are uncovered, then carry on.

#### Scenario: the guard is seated

- **WHEN** a session starts with a policy layer in the settings
- **THEN** one toast and one log line name the uncovered doors, and every door the guard allows is
  masked

#### Scenario: the notice comes once

- **WHEN** the same session runs ten more turns under the guard
- **THEN** no further notice is shown

#### Scenario: no guard, no notice

- **WHEN** a session starts with no policy layer
- **THEN** no notice is shown and every door is masked

### Requirement: The notice marks each uncovered door measured or unverified

The notice SHALL mark each door. Measured from the engine's skip notices: `session.append` rows of
the doors `attachment`, `hook-context` and `compaction`, `prompt.attachment`, `skill.prompt`,
`session.compact` and `tool.check`. Read from the 2.1.307 binary, unverified on 2.1.332:
`prompt.section`, `prompt.context`, `prompt.compose`, `settings.read` and `attribution.text`.

#### Scenario: the notice names the basis

- **WHEN** the notice is shown
- **THEN** each door in it is marked measured or unverified

### Requirement: The plugin never gets past the guard

The plugin SHALL NOT call anything to get past the guard: no classic hook, no other plugin, no
settings change. The guard's refusal of a `$.process.run` whose stdin names a Claude Code settings
file stays handled by placeholder, because that refusal is the guard's and not the plugin's to move.

#### Scenario: a settings path in a text reaches the mask

- **WHEN** a tool result names a path of a Claude Code settings file
- **THEN** the mask runs, the bin never receives the path, and the text comes back with the path
