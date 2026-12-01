## ADDED Requirements

### Requirement: Every door the engine offers a plugin is masked

A function hook SHALL mask each text the engine builds for the model or the transcript, with one
`mask --all` process per call, on: `prompt.section` and `prompt.attachment` (the text, null kept
null), `prompt.context` (each block's text), `prompt.compose` (each `session`-scope section's text),
`skill.prompt` (the text), `session.append` (the content of every row of every door but
`tool-result`), `tool.call` (the tool's result) and `prompt.submit` (the prompt).

#### Scenario: a token in a system-prompt section is masked

- **WHEN** a section of the system prompt holds a planted dummy token
- **THEN** the model's request carries the placeholder

#### Scenario: a token in an instruction file is masked

- **WHEN** a `CLAUDE.md` the engine loads holds a planted dummy token
- **THEN** the `prompt.context` block the model reads holds the placeholder

#### Scenario: an attachment and a skill are masked

- **WHEN** an injected attachment, or a skill's prompt, holds a planted dummy token
- **THEN** the text the model reads holds the placeholder

#### Scenario: a hook-context and a compaction row are masked

- **WHEN** a settings hook's added context and a compaction summary hold a planted dummy token
- **THEN** the rows are stored with the placeholder

### Requirement: A door hook changes nothing it need not and fails closed

A door hook SHALL return its input untouched when the mask changed nothing, and SHALL fail closed: a
text the mask failed on is replaced by the withheld notice and a toast says so. A save on any door
SHALL toast its id and kind; a lost value is logged, never toasted. Every event the doors name SHALL
be one the engine's declared types list.

#### Scenario: a text with no match is returned as given

- **WHEN** no source matches any text of a call
- **THEN** every hook returns its input untouched

#### Scenario: the mask fails on a system-prompt section

- **WHEN** the mask fails for a `prompt.section` call
- **THEN** the section's text is the withheld notice, a toast says so, and the log names the cause

### Requirement: A session end scrubs marked, denied and lost text too

The session-end scrub SHALL apply the same mask as every door, with the same rules, because the
engine writes a submitted prompt raw into the transcript before any hook runs, so a value to lose
typed into a prompt is there until the scrub removes it. A line the mask leaves as it is SHALL stay
byte for byte, and a structural field SHALL never be touched.

#### Scenario: a marked text leaves the transcript

- **WHEN** a session ends after a prompt held `$$- Jana Nováková -$$`
- **THEN** the transcript file holds `{{lost:marker}}` and not the name

#### Scenario: a lost detection leaves the transcript

- **WHEN** a kind rule says lose, and a prompt of the session held a token of that kind
- **THEN** the transcript holds `{{lost:<kind>}}` and not the token

## MODIFIED Requirements

### Requirement: Every row the conversation keeps is masked

Every row the session keeps SHALL be masked once, at the earliest hook that holds it: a tool's
result by the `tool.call` hook of the next requirement, because the engine makes the row from the
record that hook masked, and every other row (a response, a prompt, an attachment, a delivery) by a
function hook on `session.append`, before it is stored. Each text has every match of the four
sources of the mask replaced: a stored value of every namespace by its placeholder,
`{{secret:<id>}}` in the capture namespace and `{{secret:<namespace>/<key>}}` in any other, and the
other sources as "The mask replaces four sources on every door" says. A hook SHALL run one
`qsm-secrets mask --all` process per row or record, in `/`, because it reads stdin only and the
session's directory can be removed under it, and no process when no text is three characters long,
the shortest value the mask can match. `mask --all` SHALL list the backend once and read every value
at the same time, and read the rules once, because one read is one process and every tool call waits
on the mask. A stored value shorter than six characters SHALL NOT be masked, because it would match
inside ordinary words. When the mask fails, the row's text SHALL be replaced by a notice that it was
withheld and a toast SHALL say so, because a row that could not be masked may hold a value. The
result of every tool takes the `tool.call` hook, Read, Grep, an MCP tool and the hand-back of an
Agent included, so none has a list of its own. What cannot be masked is named, because a reader
should not assume it is: a value printed re-encoded (base64, escaped); a value of fewer than six
characters; a value inside a media block (an image or a PDF is kept as it is); the screen, an SDK
stream and Remote Control, which may show a row just before its rewrite; and an attachment's
payload, which the engine stores as made (the transcript scrub covers it once the session ends).
Under an organization's `cc-plugin-sec-default` module, seated when managed settings exist, the
engine passes a user plugin over on some doors, among them the `session.append` doors `attachment`,
`hook-context` and `compaction`, so those rows are not masked, and the session-end scrub covers only
the transcript file, not what the engine kept elsewhere.

#### Scenario: a value in a tool result is masked

- **WHEN** a tool result contains a stored value, whether or not its command named an id
- **THEN** the row is stored with the placeholder in its place and the model reads the placeholder

#### Scenario: a printing consumer is masked like any other

- **WHEN** `qsm-secrets env <key>=V -- printenv V` prints the value
- **THEN** the result holds the placeholder and not the value

#### Scenario: a result of Read, Grep, an MCP tool or an Agent is masked

- **WHEN** one of those tools returns text holding a stored value
- **THEN** the row is stored with the placeholder in its place, and a media block in the same result
  is kept as it is

#### Scenario: a file read returns a stored value

- **WHEN** the Read tool returns a file that holds a stored value
- **THEN** the row is stored with the placeholder in its place

#### Scenario: a failed mask withholds the row

- **WHEN** `qsm-secrets mask --all` fails for a row
- **THEN** the row's text is replaced by a withheld notice, a toast says so, and the log names the
  cause

#### Scenario: the session's directory is removed

- **WHEN** the worktree the session stands in is removed and the next row is appended
- **THEN** the mask still runs and the row is stored masked, not withheld

#### Scenario: one read serves a whole row

- **WHEN** a row has several text blocks
- **THEN** one `mask --all` process masks all of them

#### Scenario: no backend is chosen

- **WHEN** no backend was chosen
- **THEN** nothing can be stored, a text with no match comes back unchanged, a match to lose is
  replaced, and a match to save fails the mask so the row is withheld

#### Scenario: a listed value cannot be read

- **WHEN** a stored key is listed but its value cannot be read, as in a locked vault
- **THEN** `mask --all` fails `blocked` naming the key, and the row is withheld

#### Scenario: an entry of an older schema is stored

- **WHEN** the libsecret store holds a `service=qsm` entry with no `namespace` attribute
- **THEN** listing and `mask --all` fail naming the key and the command that removes it, because
  without a delimiter in `secret-tool` output such an entry would shift its neighbours' namespaces
