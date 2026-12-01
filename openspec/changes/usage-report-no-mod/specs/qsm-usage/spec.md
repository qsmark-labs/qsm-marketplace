## ADDED Requirements

### Requirement: The hooks module keeps no ledger, pane or tools

The plugin SHALL NOT register a hook that records sessions, the command `/qsm-usage`, or the tools
`breakdown` and `ledger`, and SHALL NOT hook `session.start`, `turn.complete`, `session.measure`,
`command.run`, `prompt.attachment` or `skill.prompt`, because the report reads the disk. The two
`tool.call` hooks (output filter, TOON wrap) stay until a separate change moves them; the module has
nothing else.

#### Scenario: A session starts after the change

- **WHEN** a session starts with qsm-usage enabled
- **THEN** qsm-usage records nothing, shows no pane, and offers no `breakdown` or `ledger` tool

### Requirement: One skill runs the report and the topic skills are gone

The plugin SHALL ship the `usage` skill and no other, because each topic is a section of the report
the person picks at the start. The rules of `unused`, `duplicates` and `claude-md` below are those
sections' rules.

#### Scenario: A question about one topic

- **WHEN** the person asks which extensions they never use
- **THEN** the `usage` skill offers the report with `unused` preselected, and no `unused-extensions`
  skill exists

## MODIFIED Requirements

### Requirement: Every extension is listed, and the unused ones are offered for removal

The `unused` section SHALL list every MCP server, skill, plugin, agent, and command the user has
installed, each with its uses in the window from the transcripts and its resident cost, and its
share and history verdict. Every item with no use in the window SHALL be listed as possible to
remove, each as one suggestion the person can pick, with its type and its saving, and the section
SHALL offer a keep-all by picking none. Built-in items and items enabled by managed policy SHALL be
listed but never offered. An item with no usage signal at all, such as a theme or an output style,
SHALL be offered with the note that the verdict rests on the person's pick. A deferred MCP server
SHALL be offered with a saving of zero tokens and the reason: one less connection to maintain.
Removal SHALL use each item's own reversible switch, never a command that deletes its configuration
or credentials.

#### Scenario: Three unused items

- **WHEN** two skills and one MCP server have no use in the last 10 sessions
- **THEN** the section lists all installed extensions, marks those three as possible to remove, and
  offers each as a suggestion with its saving

#### Scenario: The user picks one

- **WHEN** the person picks one skill in the report
- **THEN** only that skill is switched off, and the agent names the switch that undoes it

### Requirement: Duplicates are found across every surface

The `duplicates` section SHALL find the same content or capability in two places: guidance in a
local instruction file that a checked-in one already covers; a rule, a memory, and an instruction
file that say the same thing; two skills whose descriptions trigger on the same requests; two
agents, skills, or commands with the same name; one MCP server configured at two scopes; and two
extensions that provide the same capability. Each finding SHALL name both places, recommend which
one stays and why, and propose removing the other. A contradiction, where two places disagree in a
way that changes behaviour, SHALL be reported by the `contradictions` section with both sides
quoted and left to the person.

#### Scenario: Two skills compete for one request

- **WHEN** two installed skills both list "reduce my context" as a trigger
- **THEN** `duplicates` names both, recommends one to keep, and proposes removing or narrowing the
  other

#### Scenario: A memory restates a rule

- **WHEN** a memory says the same thing as a loaded rule
- **THEN** `duplicates` proposes deleting the memory and keeping the rule

### Requirement: Every instruction-file cut or move carries its own reason

The `claude-md` section SHALL propose each cut and each move to lazy loading as its own finding,
quoting the block and giving the reason that block alone goes or moves: what the code, a hook, or a
linter already says for a cut, and which package or task it belongs to for a move. A block that
states why a choice was made, and every "never do X" rule, SHALL be kept, and a move that would
leave a "never" rule only in a lazily loaded file SHALL keep it in the root file. A file with
nothing to cut SHALL be reported as lean, with no finding. Nothing SHALL change that the person did
not pick.

#### Scenario: A long file with doubled rules

- **WHEN** a CLAUDE.md repeats a rule in two sections and lists a directory layout the code shows
- **THEN** each of the two blocks is proposed as its own cut, quoted, with a reason of its own (the
  duplicate and where the rule stays, the layout and the command that regenerates it), and the
  "never do X" rules are not proposed

#### Scenario: A lean file

- **WHEN** every line of an instruction file is a gotcha or a convention the code cannot say
- **THEN** the section says the file is already lean, and proposes no cut

### Requirement: Structured tool output reaches the context as TOON when that is smaller

The hooks module's `tool.call` hook SHALL decide which tool results to offer for conversion and
the plugin's binary SHALL convert them. The hook SHALL offer the result of every tool call that
matches the plugin's list of wrapped commands and is longer than about 4,000 characters, by
running `qsm-usage toon wrap --stdin --json` with the output on standard input. The binary SHALL
try JSON, then YAML, then TOML, accept a parse only when it gives an object or an array, and
answer TOON only when the text is larger than about 1,000 tokens and its TOON encoding is at
least 20% smaller; otherwise it SHALL answer to keep the original, and both answers exit 0. When
the binary answers TOON, the hook SHALL hand the model the TOON encoding instead, under one line
naming the detected format, both sizes, and how to get the raw output (`QSM_TOON=0` before the
command). The list is one place in the plugin: Bash command patterns and MCP tool name patterns,
with defaults such as `qsm-* --json`, `gh * --json *`, `kubectl * -o json`, and `mcp__*`, which
the user edits as the plugin's `toonWrap` option. The hook SHALL never
offer a `Read` result, a Bash command that prints a file (`cat`, `head`, `tail`
on a path), or a result that reports an error, because the model edits files by their exact text
and must see an error as it came. When the binary is absent, exits non-zero, prints no valid
envelope, or times out, the hook SHALL leave the output unchanged and show one
`qsm-usage ERROR: tool.call:` line, never blocking the call. The hook SHALL record nothing: a
saving is visible to the report only as the converted text the transcripts hold.

#### Scenario: A large JSON listing from a wrapped command

- **WHEN** `gh pr list --json number,title,author` prints 6,000 tokens of uniform objects
- **THEN** the model receives the TOON encoding under the line naming JSON and both sizes

#### Scenario: A large YAML listing from a wrapped command

- **WHEN** a wrapped call prints a large YAML sequence of uniform mappings
- **THEN** the model receives the TOON encoding under the line naming YAML

#### Scenario: A file printed with cat

- **WHEN** `cat package.json` prints a large JSON file
- **THEN** the output reaches the model unchanged and the binary is not asked

#### Scenario: TOON would not help

- **WHEN** a wrapped command prints deeply nested JSON and the binary answers to keep the original
- **THEN** the output reaches the model unchanged

#### Scenario: The binary is absent

- **WHEN** a wrapped command prints large JSON and `qsm-usage` cannot start
- **THEN** the output reaches the model unchanged and one `qsm-usage ERROR: tool.call:` line is
  shown

#### Scenario: Plain text is not structured

- **WHEN** `qsm-usage toon wrap --stdin` reads prose
- **THEN** it answers to keep the original with the format `null`, and exits 0

## REMOVED Requirements

### Requirement: A ledger records every session at no model cost

**Reason**: The report reads the transcripts on disk, which hold every session and reach back before
any install; a hook that records the same facts is a second copy that disagrees with them and costs
a hook run in every session. The person decided qsm-usage ends with no Claude mod.

**Migration**: "The report reads what is on disk and records nothing" and "The hooks module keeps no
ledger, pane or tools". The ledger's data directory is plugin data that Claude Code removes with the
plugin; qsm-usage no longer reads it.

### Requirement: /qsm-usage shows the current session at no model cost

**Reason**: A pane is a Claude mod, and one session's breakdown answers a narrower question than the
report does.

**Migration**: The `context` section of the report.

### Requirement: Topics are separate skills that run alone or inside a review

**Reason**: Eight skills that each ask their own questions are replaced by sections of one report
the person picks at the start.

**Migration**: "The report is made of sections the person picked": a question about one topic
preselects its section.
