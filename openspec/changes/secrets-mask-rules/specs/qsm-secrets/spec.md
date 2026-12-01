## ADDED Requirements

### Requirement: The mask replaces four sources on every door

Every text the mask is given SHALL have each match of four sources replaced, on every door and not
only the prompt: (a) a value stored in the vault, six characters or longer, outside the namespace
`deny`; (b) a possible secret found by the capture's detection, with its kind; (c) the text between
the markers `$$-` and `-$$`, one space beside each marker dropped, so `$$- Jana -$$` masks `Jana`;
(d) a value stored in the namespace `deny`, the person's denylist.

#### Scenario: a detected token in a tool result is saved

- **WHEN** a tool result holds a token of a known shape that is not stored
- **THEN** the model reads `{{secret:cap_<hex>}}`, the vault holds the value, the capture index has
  a row for it, and a toast names the new id and its kind

#### Scenario: a marked text is lost

- **WHEN** a prompt holds `$$- Jana Nováková -$$`
- **THEN** the model reads `{{lost:marker}}`, and nothing was stored in the vault

#### Scenario: a denylist value is lost wherever it appears

- **WHEN** the namespace `deny` holds `Nováková` and a file the agent reads holds that name
- **THEN** the result holds `{{lost:denylist}}` in its place

### Requirement: A short denylist value matches whole words only

A `deny` value of fewer than six characters SHALL match only as a whole word, a letter or digit on
neither side, because a short name would otherwise match inside ordinary words. A `deny` entry of
fewer than three characters SHALL fail the mask naming the key and the command that removes it,
because a silent skip is a leak.

#### Scenario: a short name inside a longer word is left alone

- **WHEN** `deny` holds `Jan` and a text holds `Jan` and `January`
- **THEN** the first becomes `{{lost:denylist}}` and `January` is unchanged

#### Scenario: a denylist entry is too short

- **WHEN** `deny` holds an entry of two characters
- **THEN** the mask fails naming that key and the command that removes it

### Requirement: A match is saved or lost

Each match SHALL get one of two actions. Save stores the value in the vault, reusing the id of a
value already stored, and the text gets `{{secret:<id>}}`. Lose never stores the value and the text
gets `{{lost:<kind>}}`, so no id resolves to it and nothing derived from it enters the context. The
kind is `vault` for (a), `marker` for (c), `denylist` for (d), and for (b) the kind detection gave.

#### Scenario: one value twice is stored once

- **WHEN** a text holds the same new token twice
- **THEN** both become the same `{{secret:cap_<hex>}}` and the vault holds one entry

### Requirement: The default action follows the kind

The default action SHALL be save for `vault` and every detection kind, because a false positive
costs two keys and a mask while a miss is permanent, and lose for `marker` and `denylist`, because
the person chose that text to be hidden, not to be used.

#### Scenario: the defaults

- **WHEN** no rule exists and a marker, a denylist value and a GitHub token are masked
- **THEN** the marker and the denylist value are lost and the token is saved

### Requirement: Matches never overlap and a placeholder is never matched again

Marker text SHALL claim its range first, stored values and `deny` entries next (the longest first),
detection last on what is left, and a placeholder already in the text, `{{secret:...}}` or
`{{lost:...}}`, SHALL never be matched again, so a token inside a marker is lost with it and stored
nowhere.

#### Scenario: a token inside a marker is lost with it

- **WHEN** a marker holds a token of a known shape
- **THEN** the text holds one `{{lost:marker}}` and the vault holds no entry for the token

#### Scenario: a placeholder is not matched again

- **WHEN** a text holds `{{secret:cap_<hex>}}` and `{{lost:marker}}`
- **THEN** it passes byte for byte

### Requirement: An unclosed marker stops a prompt and passes elsewhere

A `$$-` with no closing `-$$` in the same text is no marker. On the prompt it SHALL drop the prompt
with a message naming the unclosed marker, because the intent is plain and the text would reach the
model; on any other door the text SHALL pass unchanged, because a script or a file may hold `$$-`
for another reason.

#### Scenario: an unclosed marker stops a prompt

- **WHEN** a prompt holds `$$- my password` and no `-$$`
- **THEN** the prompt is dropped with a message naming the unclosed marker

#### Scenario: an unclosed marker in a file passes

- **WHEN** a tool result holds `$$-` with no `-$$`
- **THEN** the text passes unchanged

### Requirement: With no backend a match to save fails the mask

With no backend chosen, a match to lose SHALL be replaced and a match to save SHALL fail the mask,
so the row is withheld as for any failed mask, because passing it on would be a miss.

#### Scenario: a match to save has no backend

- **WHEN** no backend was chosen and a text holds a marker and a detected token
- **THEN** the marker is lost, the token's action is save, the mask fails, and the row is withheld

### Requirement: The most granular rule wins

The action of a match SHALL be chosen by the most granular rule that exists: a rule for that item,
else a rule for its kind, else the default. Rules live in one file, `rules.json` in the data
directory, written atomically under a lock; one that cannot be read or does not match its shape
SHALL fail the mask naming the file, so the row is withheld, because a wrong default is a leak.

#### Scenario: a kind rule changes the default

- **WHEN** `qsm-secrets rule --kind pem-block lose` was run and a certificate appears in a tool
  result
- **THEN** the result holds `{{lost:pem-block}}` and the vault holds no entry for it

#### Scenario: an item rule beats a kind rule

- **WHEN** `rule --kind github-pat save` is set, `rule --id cap_<hex> lose` is run for one captured
  token, and that token and another token of the shape appear in a text
- **THEN** the first becomes `{{lost:github-pat}}` and the second `{{secret:cap_<hex>}}`

#### Scenario: a damaged rules file withholds the row

- **WHEN** `rules.json` is not valid JSON of its shape
- **THEN** the mask fails naming the file and the row is withheld

### Requirement: An item rule is found through an HMAC of the value

An item rule SHALL be looked up through an HMAC-SHA-256 of the value under a key kept in the vault
(namespace `qsm-rules`, key `hmac`, made by the first item rule), so one in-memory lookup answers
what to do with a value. The file holds the hash, action, kind and time, never a value, nor a hash
anyone could guess without the vault.

#### Scenario: the rules file holds no value

- **WHEN** an item rule exists
- **THEN** the file holds neither the value nor its SHA-256, and no `rules` output prints one

### Requirement: Rules are listed without a value

`qsm-secrets rules` SHALL print every kind with its action (the rule, or the default marked as such)
and every item rule (the first eight hex of its hash, kind, time, action), text or `--json`, and
never a value.

#### Scenario: rules lists kinds and items

- **WHEN** one kind rule and one item rule exist
- **THEN** `rules` prints every kind with its action, the one kind marked as a rule, and one item
  row with eight hex of the hash

### Requirement: A kind rule is set for a listed kind

`qsm-secrets rule --kind <kind> <save|lose|default>` SHALL set or remove the rule of a kind that
`rules` lists; `vault` is not one, because a stored value is already saved.

#### Scenario: an unknown kind is refused

- **WHEN** `qsm-secrets rule --kind vault lose` or `--kind nothing-like-it lose` runs
- **THEN** the verb answers `usage` naming the kinds `rules` lists

### Requirement: An item rule is set for a capture

`qsm-secrets rule --id <id> <save|lose|default>` SHALL set an item rule for the value stored under
the id of a capture (an id with a row in the capture index), and for `lose` SHALL remove the entry
and its row after the rule is written. Any other id SHALL be refused `blocked`, because a value
stored by hand is found only by the vault and losing it would leave nothing to mask it.

#### Scenario: losing a capture removes its entry

- **WHEN** `qsm-secrets rule --id cap_<hex> lose` runs
- **THEN** the entry and its index row are gone, `rules` lists one item rule for its kind, and
  `list` no longer names the id

#### Scenario: a value stored by hand cannot be lost

- **WHEN** `qsm-secrets rule --id qsm/deploy-key lose` names a key set with `set`
- **THEN** the verb answers `blocked` and the entry is still stored

### Requirement: An item rule is removed by its hash prefix

`qsm-secrets rule --item <hex prefix> default` SHALL remove the one item rule the prefix names, and
SHALL answer `missing` for a prefix that names none and `usage` for one that names several, because
a lost value has no id left to name it by.

#### Scenario: a rule is removed by the prefix `rules` printed

- **WHEN** `rule --item <eight hex of an item> default` runs
- **THEN** `rules` no longer lists that item

### Requirement: The review pane can lose a capture

The review pane SHALL take the key `l` on a row: the row asks "y to lose" for 3 seconds, `y` runs
`qsm-secrets rule --id <id> lose` and the row leaves, and any other key or the timeout returns it.
A failed `rule` SHALL keep the row with its outcome code and a toast. `d` SHALL stay a plain delete
that sets no rule.

#### Scenario: l then y loses the entry

- **WHEN** the person presses `l` then `y` on a captured row
- **THEN** the row leaves, the entry is no longer stored, and `qsm-secrets rules` lists an item rule

#### Scenario: l then another key keeps the row

- **WHEN** the person presses `l` and then the down arrow
- **THEN** the row is not armed and nothing changed

#### Scenario: a failed lose keeps the row

- **WHEN** `qsm-secrets rule --id <id> lose` answers `blocked` for the row
- **THEN** the row stays with the code beside it and a toast names the id and the code
