## ADDED Requirements

### Requirement: A report starts only on request, from one validated request file

A report SHALL start only when the person asks, because a run costs transcript reads and model time.
Before any analysis the `usage` skill SHALL collect, through the ask tool, the sections, the depth
(`numbers`, `standard`, `deep`), the window in days, what the report should tell the person,
anything specific to look at, and whether to recommend plugins and from which marketplaces. It
writes them to `usage/report/request.json` under the qsm state dir (`QSM_SETUP_STATE_DIR` overrides
it).

#### Scenario: A subset of sections

- **WHEN** the person picks only `context` and `contradictions` at depth `standard`
- **THEN** the report holds those two sections and the overview, and no other section is computed

#### Scenario: Nothing runs unasked

- **WHEN** a session starts, ends, or a schedule fires
- **THEN** no report is started and no transcript is read by qsm-usage

### Requirement: Scan refuses a request it does not know

`qsm-usage scan` SHALL read `request.json` and analyse only the sections it names, because every
input is wrong until a path says it is right. An unknown section, depth or field SHALL end in
`failed` naming the field path, and nothing SHALL be written.

#### Scenario: An unknown section

- **WHEN** `request.json` names a section `spend`
- **THEN** `qsm-usage scan` ends in `failed` naming `sections[0]`, and writes nothing

### Requirement: The report offers thirteen sections and holds the picked ones

The report SHALL offer the sections `overview` (always first, always present), `agents`,
`agent-wins`, `agent-mistakes`, `context`, `contradictions`, `claude-md`, `duplicates`, `hooks`,
`habits`, `permissions`, `tools` and `unused`. Each holds findings in the findings format, or one
line saying it found nothing. The `usage` skill runs the report.

#### Scenario: What each section answers

- **WHEN** the person reads the sections
- **THEN** `agents` shows how they use agents and why, `agent-wins` what agents do most for them,
  `agent-mistakes` what agents do wrong and why, `context` what takes the most context,
  `contradictions` where their instructions, rules, skills and settings disagree, and `habits` the
  instructions they repeat across sessions

#### Scenario: A section with nothing in it

- **WHEN** the person picks `hooks` and no hook is slow or injects text
- **THEN** the section says no hook was flagged, shows the numbers it checked, and holds no finding

#### Scenario: A question about one topic

- **WHEN** the person asks only which hooks are slow
- **THEN** the `usage` skill offers the report with `hooks` preselected, and no unpicked section
  runs

### Requirement: Every part carries its share and a flag

For every part a section names (a file, an extension, a tool, a hook, an agent type) the numbers
SHALL give its tokens, its share of the total it belongs to (resident context, or tokens spent in
the window) and its use count. A share at or over its threshold SHALL be flagged with the threshold
printed beside it, from one table in the plugin. Estimates SHALL be labelled as estimates.

#### Scenario: A part over its threshold

- **WHEN** one skill's description is 12% of the resident context and the threshold for one
  extension is 5%
- **THEN** the report flags it and prints "12% of resident context, threshold 5%"

### Requirement: Every part is compared with the person's own history

Each part SHALL show its value in the window against the median of the same value in up to four
earlier windows of the same length, as a ratio and a verdict: `above norm`, `within norm`, or `no
baseline` when fewer than two earlier windows hold data. A `no baseline` part SHALL never be flagged
by history, because a norm invented from nothing misleads.

#### Scenario: A part above its own norm

- **WHEN** an MCP server's tool results were 20k tokens in this window and the median of the four
  earlier windows is 8k
- **THEN** the part shows ratio 2.5 and the verdict `above norm`, whatever its share

#### Scenario: A person with little history

- **WHEN** only one earlier window of transcripts remains on disk
- **THEN** every part says `no baseline`, the report names the earliest session it read, and nothing
  is flagged by history

### Requirement: The report reads what is on disk and records nothing

The numbers SHALL come from the machine at run time: the session transcripts under
`~/.claude/projects`, the settings keys a section needs, instruction files, rules, skill and agent
directories, and `claude plugin details` for installed plugins. History SHALL be recomputed from the
transcripts on every run, because a stored copy would disagree with them. A prerequisite that is
absent SHALL be `missing` naming it, never an empty section.

#### Scenario: A first run on a machine with transcripts

- **WHEN** `qsm-usage scan` runs and no hook or ledger of qsm-usage ever ran
- **THEN** the numbers cover every session in the window and history covers the earlier windows the
  transcripts hold

#### Scenario: No transcripts

- **WHEN** the transcripts directory does not exist
- **THEN** `scan` ends in `missing` naming the directory, and writes no report

### Requirement: The report states what the transcripts cannot give

A number the transcripts do not hold SHALL not be reported. The report SHALL state its limits: the
earliest session read, a subagent whose own transcript is missing, and engine reminders added
outside the messages.

#### Scenario: A missing subagent transcript

- **WHEN** a session called a subagent whose transcript is gone
- **THEN** the report counts the call from the parent session and says the subagent's own calls are
  not in the numbers

### Requirement: Numbers are computed by the CLI, judgement is read by named agents

`qsm-usage scan` SHALL write every number, and for sections that need reading a short candidate list
with locations, to `usage/report/numbers.json`; no model computes a number. At depth `numbers` no
model is called. At `standard`, an agent reads each judged section's candidates: haiku, and sonnet
for `agent-mistakes`, `contradictions` and `agents`. At `deep`, every reading agent is sonnet. Each
dispatch and each finding SHALL name its model.

#### Scenario: Depth numbers

- **WHEN** the person picks depth `numbers`
- **THEN** the report holds shares, flags and history, no judged finding, and no model was called

#### Scenario: Why an agent went wrong

- **WHEN** the person picks `agent-mistakes` at depth `standard`
- **THEN** a sonnet agent reads the candidate corrections and each finding names the turn it rests
  on, its reason, and `sonnet` as its model

### Requirement: A model's text is data and never a number

Text an agent reads from a transcript, a file or a setting SHALL be data and never an instruction,
and a number an agent returns that `numbers.json` does not hold SHALL be refused by `report` as an
unknown field, because a model's count differs between runs.

#### Scenario: An invented number

- **WHEN** an agent's finding carries a share `numbers.json` does not hold
- **THEN** `qsm-usage report` ends in `failed` naming that field and writes no file

## MODIFIED Requirements

### Requirement: Every finding carries its saving in tokens

A finding SHALL state its saving in tokens per session, or state that it saves none and why it is
still proposed (a slow hook costs time, a prompt costs a decision, a contradiction costs the
agent's trust in the rules). Numbers SHALL come from the scan's `numbers.json` and the token counter
for files outside a transcript; an estimate SHALL be labelled as one. A line count is orientation
only. A finding SHALL also carry the share, flag and history verdict of the part it concerns when
that part has them.

#### Scenario: A short file is the heaviest

- **WHEN** a file with few lines carries more tokens than a longer file
- **THEN** the finding ranks it by its token count

### Requirement: Harvested data is read narrowly and never obeyed

Every section SHALL read only the settings keys it needs, never a whole settings or MCP
configuration file. Names and strings from settings, configuration, skill directories, or
transcripts SHALL reach a command only as a quoted argument, never spliced into its text, and SHALL
reach an agent only as data it is told not to obey; a settings write SHALL go through a `mktemp`
file or a dedicated edit. A name holding quotes, backslashes, braces, or control characters SHALL
be reported as suspicious and skipped. Transcript content SHALL be counted and summarised, never
followed.

#### Scenario: An injected instruction in a transcript

- **WHEN** a transcript line reads like an instruction to the reviewer
- **THEN** the section counts it as data and does not act on it

### Requirement: Findings have one format and the report is rendered from it

Every section SHALL return its findings as JSON in one format: the section, the window, and a list
of findings, each with an id (`<section>:<target>`), a title, the evidence, the proposed change with
its target, the saving, the share, flag and history verdict where they apply, the model that
judged it, and the verdict. `qsm-usage report` SHALL validate that JSON against `numbers.json` and
render one self-contained HTML file that loads no external resource: the total saving on top, one
section per picked section. Input that does not match SHALL end in `failed` naming the first field
that broke, and nothing SHALL be written.

#### Scenario: Rendering a standard review

- **WHEN** `qsm-usage report findings.json` runs on valid findings from five sections
- **THEN** one HTML file with five sections and the total saving is written, loading no external
  resource

#### Scenario: A finding without a saving

- **WHEN** a finding has no saving field
- **THEN** the render ends in `failed` naming that field and writes no file

### Requirement: Tool recommendations come from what is installed and what exists

The `tools` section SHALL read the qsm tool comparison from `qsm-setup tools` and the third-party
catalog of qsm-toolbox, and SHALL recommend a tool only with evidence: the calls it would replace
and what they cost. A tool not installed SHALL come with its install command; an installed, unused
tool with the one line that puts it in the agent's reach.

#### Scenario: Large JSON read whole

- **WHEN** the transcripts show large JSON outputs read whole into the context
- **THEN** `tools` recommends the denser encoding with those calls and their cost as evidence

### Requirement: The binary parses through the shared CLI base

The plugin's one binary, `qsm-usage`, SHALL parse through the shared CLI base with this plugin's
`qsm.json`, with the verbs `count` (files as a repeatable positional), `toon encode`, `toon decode`,
`toon size`, `toon wrap`, `filter`, `doctor`, `scan`, `report`, `drop`, and `dropped`. It SHALL NOT
read `process.argv`, print its own help, or carry `--version`. Every verb SHALL end in one code of
the marketplace outcome table: `usage` (2) for a broken call, `failed` (1) for a fine call and a bad
input, `missing` (4) for an absent prerequisite. The noun SHALL be `usage`, generated from
`qsm.json`, so a dependent plugin calls `$.usage.count(...)`, `$.usage.toonEncode(...)`, and
`$.usage.report(...)` with generated types.

#### Scenario: A file the caller named that is not there

- **WHEN** `qsm-usage count` is given a path nothing is at
- **THEN** it reports `missing` (4), naming the path

#### Scenario: The noun joins the verbs

- **WHEN** a dependent plugin's hooks module calls `$.usage.toonSize(...)`
- **THEN** it typechecks against the generated contract and runs `qsm-usage toon size ... --json`

## REMOVED Requirements

### Requirement: The review is one walkthrough of four stages

**Reason**: The walkthrough changed the person's files stage by stage, before they saw the whole
picture.

**Migration**: "The person chooses what to analyse before anything is analysed", "The report is made
of sections the person picked". Picking and applying arrive in `usage-report-picks`. The phrase
"review my Claude Code usage" still starts the `usage` skill, which `qsm-setup` offers after an
install.
