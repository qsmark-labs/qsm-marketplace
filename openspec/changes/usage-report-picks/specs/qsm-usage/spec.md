## ADDED Requirements

### Requirement: The report is served on loopback by one server

`qsm-usage serve` SHALL render `usage/report/report.html` from `findings.json`, start a server on
127.0.0.1 only in its own session, print its URL and return. A Windows browser reaches it under WSL
mirrored networking because both share the loopback. The server SHALL answer only a loopback Host
and take a write only from its own page. A `serve` with no `findings.json` SHALL end in `missing`
naming it.

#### Scenario: Serving the report

- **WHEN** `qsm-usage serve` runs after a report was written
- **THEN** it prints `http://127.0.0.1:<port>/`, a browser opens the report there, and `serve`
  returns while the server keeps running

#### Scenario: Serving twice

- **WHEN** `qsm-usage serve` runs while its server is running
- **THEN** it prints the same URL and starts no second process

### Requirement: Stop ends the server and everything it started

`qsm-usage stop` SHALL end the server and every process it started, remove `usage/server.json` (pid,
port, start time), and name each removal. With none running it SHALL say so and exit 0.

#### Scenario: Stopping

- **WHEN** `qsm-usage stop` runs with a server running
- **THEN** the server and its processes are gone, `usage/server.json` is gone, and a second `stop`
  says nothing was running

### Requirement: The server leaves nothing behind

Every process the server starts SHALL carry the owner mark `QSM_OWNER`, which `lib/reap.ts` finds
and ends. On start `serve` SHALL first remove what a crashed run left, naming each removal. The
server SHALL write only `usage/report/` and `usage/server.json`, and the test run SHALL fail by name
when it leaves a process running.

#### Scenario: A crashed server

- **WHEN** a server was killed with `kill -9` and `usage/server.json` still names its pid
- **THEN** the next `serve` removes the file, names it, and starts a fresh server

### Requirement: A pick is saved to one file and validated at the door

The page SHALL let the person pick a suggestion (`do`), drop it, and write a note per suggestion and
a general one, saving the whole state to `usage/report/picks.json` on every change, atomically, as
`{ report, picks: [{ id, choice, note }], note }`. The server SHALL accept a write only when every
`id` names a suggestion in `findings.json`, every `choice` is `do` or `drop` and no field is
unknown, else answer with the first field that broke and write nothing.

#### Scenario: A click lands in the file

- **WHEN** the person picks `unused:skill pdf-tools` in the browser and writes a note
- **THEN** `usage/report/picks.json` holds that id with choice `do` and the note

#### Scenario: A pick for something that is not offered

- **WHEN** a write names an id `findings.json` does not hold
- **THEN** the server answers with that field, and `picks.json` is unchanged

### Requirement: Picks are read through one verb, and a drop is remembered

`qsm-usage picks` SHALL print `picks.json` validated against the same shape, as text or `--json`,
ending in `failed` naming the first bad field and `missing` when none were saved. A `drop` pick
SHALL also be recorded as `qsm-usage drop <section>:<target>` does, and a later report SHALL not
offer a finding whose key is listed.

#### Scenario: A dropped suggestion

- **WHEN** the person drops `unused:skill pdf-tools`
- **THEN** `qsm-usage dropped` lists it and the next report does not offer it

### Requirement: The agent carries out only the picks of the current report

After the person says they are done, the `usage` skill SHALL read `qsm-usage picks`, carry out
exactly the `do` picks in report order, list every changed file with its undo, then run
`qsm-usage stop`. A suggestion without a pick SHALL change nothing. It SHALL refuse picks whose
`report` is not the current `findings.json`'s generation time, because the code or settings may have
moved since, and SHALL read only the person's notes as instructions.

#### Scenario: Two picks of five

- **WHEN** the person picked two suggestions of five and dropped one
- **THEN** only those two are carried out, the other three change nothing, and the agent lists the
  files it changed with their undo

#### Scenario: Picks from an older report

- **WHEN** `picks.json` names a `report` time older than the current `findings.json`
- **THEN** the agent carries out nothing and tells the person to pick again in the new report

#### Scenario: No pick

- **WHEN** every suggestion is dropped or unpicked
- **THEN** no file changes and the agent says so

### Requirement: The served page carries the pick controls, and only its own origin is contacted

The report page SHALL show, beside each finding, controls to pick it, drop it and write a note, and
SHALL contact only its own origin. Opened as a file it SHALL show the same report with the controls
disabled and say why, because a file has no server to save to.

#### Scenario: The report opened as a file

- **WHEN** `report.html` is opened from disk
- **THEN** the findings are readable, the controls are disabled, and the page says to run
  `qsm-usage serve`

### Requirement: A permission rule is confirmed on its own

A picked suggestion that adds a permission rule SHALL be confirmed once more, naming every rule it
grants, because it widens what runs without asking. A removal SHALL use the item's own reversible
switch, never a command that deletes its configuration or credentials.

#### Scenario: A permission rule

- **WHEN** a picked suggestion adds an allow rule
- **THEN** the agent names the rule and asks once more before writing it

### Requirement: Plugin recommendations come from verified marketplaces or ones the person names

When the person asked for recommendations, a suggestion SHALL name the problem found, the plugin,
its marketplace, the evidence and the install command. Candidates come from
`claude plugin list --available --json`, limited to the verified marketplaces (the built-in
Anthropic directory and `claude-plugins-official`) and any the person named, because a configured
marketplace is trusted for installing, not for advice. Nothing SHALL be installed before the person
picks it.

#### Scenario: A problem a verified plugin addresses

- **WHEN** the report finds large JSON read whole into the context and an official plugin addresses
  it
- **THEN** a suggestion names the problem, the plugin and `claude-plugins-official`, the tokens at
  stake and the install command

#### Scenario: A marketplace the person did not name

- **WHEN** a third marketplace is configured on the machine and not named in the request
- **THEN** no suggestion comes from it

## MODIFIED Requirements

### Requirement: Every applied change can be undone on its own

A change to a file under the user's Claude home SHALL be committed on its own, one suggestion per
commit; when that directory is not a git repository, the agent carrying out the picks SHALL put it
under git and commit its current state first. A change to a checked-in project file SHALL be left
in the working tree for the person to review, never committed by the agent.

#### Scenario: An untracked rules directory

- **WHEN** the first picked change targets a rules directory with no git history
- **THEN** the agent initialises git there, commits the current state, and only then applies and
  commits the change

### Requirement: The binary parses through the shared CLI base

The plugin's one binary, `qsm-usage`, SHALL parse through the shared CLI base with this plugin's
`qsm.json`, with the verbs `count` (files as a repeatable positional), `toon encode`, `toon decode`,
`toon size`, `toon wrap`, `filter`, `doctor`, `scan`, `report`, `serve`, `stop`, `picks`, `drop`,
and `dropped`. It SHALL NOT read `process.argv`, print its own help, or carry `--version`. Every
verb SHALL end in one code of the marketplace outcome table: `usage` (2) for a broken call, `failed`
(1) for a fine call and a bad input, `missing` (4) for an absent prerequisite. The noun SHALL be
`usage`, generated from `qsm.json`, so a dependent plugin calls `$.usage.count(...)`,
`$.usage.toonEncode(...)`, and `$.usage.report(...)` with generated types.

#### Scenario: A file the caller named that is not there

- **WHEN** `qsm-usage count` is given a path nothing is at
- **THEN** it reports `missing` (4), naming the path

#### Scenario: The noun joins the verbs

- **WHEN** a dependent plugin's hooks module calls `$.usage.toonSize(...)`
- **THEN** it typechecks against the generated contract and runs `qsm-usage toon size ... --json`

## REMOVED Requirements

### Requirement: After the stages, one plan and one pick per finding

**Reason**: Picking happens in the served report, not in four rounds of ask-tool questions, and a
"task for later" in the task tool was a second tracker for suggestions the person can simply not
pick.

**Migration**: "Picks are saved to one file, validated at the door" and "The agent carries out only
the picks"; a drop keeps its `qsm-usage drop` record, and a permission rule is still confirmed on
its own.
