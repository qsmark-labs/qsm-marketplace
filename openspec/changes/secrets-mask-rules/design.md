## Context

`qsm-secrets mask --all` (`lib/run.ts`) swaps stored values for placeholders, one process per row;
detection (`lib/detect.ts`, kinds from `secrets-recall-detection`) runs only in `capture`, on the
prompt. The capture index and review pane come from `secrets-vault-review`. The hooks module may
not import root `lib/`.

## Goals / Non-Goals

**Goals:** one mask function, two actions, the most granular rule winning, the reverse lookup of a
rule one in-memory hash lookup.

**Non-Goals:** new doors and the guard notice (the next two changes), a third action.

## Decisions

1. **One function.** `lib/mask-text.ts` takes a text, the stored values, the rules and a vault to
   store into, and returns the text and what it matched (id or lost, kind, action). `mask --all`
   calls it per string and gains `--session` and `--cwd` for the capture-index row of each save;
   `capture` calls it for the prompt and keeps its `name=value` naming. Chosen over a mask per
   source because the claim order is one decision that two copies would drift on.
2. **Claim order.** Marker text first, then stored values and `deny` entries (longest first, as
   `storedValues` does), then detection on what is left, each pass skipping claimed ranges and every
   `{{secret:...}}` or `{{lost:...}}`. The person's explicit mark outranks a guess, and a token
   inside a marker must not be stored.
3. **Actions and defaults.** Save for `vault` and every detection kind, lose for `marker` and
   `denylist`: a credential may be needed in a command, text the person hid never is. The lost
   placeholder is `{{lost:<kind>}}` with no tag from the value: a tag would let the model tell two
   lost values apart, which is information about the value, and a short tag of a name is guessable.
4. **The hash is HMAC-SHA-256, the key lives in the vault.** `Map<hash, action>` is built once per
   process from `rules.json`, then O(1) per match; the hash is computed per match, never per stored
   value. `node:crypto` is in the compiled binary and a few microseconds fast. Rejected: `Bun.hash`
   or xxhash (not collision-resistant), BLAKE3 (a dependency for no gain), bcrypt or argon2 (slow by
   design, which defeats the lookup). Plain SHA-256 is rejected because the denylist and markers
   hold names, a dictionary of names is small, and `rules.json` is a plain file in the home
   directory: the capture index's rule is that a file outside the vault holds no value or part of
   one. The 32-byte key is made by the first item rule, stored as namespace `qsm-rules`, key `hmac`,
   read in the same batch as every other value and excluded from masking.
5. **`rules.json`** sits beside `captures.json`, written the same way: a `kinds` map from kind to
   `save` or `lose`, and an `items` map from hex hash to `{ action, kind, at }`. Parsed against that
   shape on every load; an unknown field, kind or action fails the mask naming the file. Kinds are
   the detection kinds, `marker` and `denylist`; `rules` prints them. No version field.
6. **Per-item rules from the pane and a verb.** `l` then `y` runs `qsm-secrets rule --id <id> lose`:
   read the value (never printed), hash, write the rule, then remove the entry and its row. This
   order leaves a harmless rule and entry after a crash; the other could lose the value with no
   rule. Only a capture can be lost, because a lost value is found again only by detection and a
   value stored by hand only by the vault. A captured value in a context detection would not flag
   is then unmasked: the price of lose, stated in the README. `d` stays a plain delete. A kind rule
   has no pane key; the verb is enough.
7. **The denylist is the namespace `deny`.** `set <name> --folder deny` stores, `list` shows, `rm`
   removes: no new verb. It is not the `content-denylist` skill (a gitleaks rule list of names to
   scan repositories); the README says so. Values of 3 to 5 characters match whole words only; fewer
   than 3 fail the mask loud, because a two-letter value is a silent leak or a masked alphabet.
8. **Markers.** `$$-` to the first following `-$$`, not nested, across lines, one space beside each
   marker belonging to it. An unclosed one is no marker: on the prompt it drops the prompt (the path
   of a failed capture), elsewhere it passes, because `$$` is the shell's process id.

## Risks / Trade-offs

- **The vault floods with detected strings** → each save toasts; `captures` and the pane list them;
  a kind rule turns a noisy kind to lose; `d` deletes.
- **A rule for a capture that detection no longer finds unmasks it** (decision 6) → named where
  the person chooses it.
- **`{{lost:<kind>}}` confuses the model** → plain text naming a kind; accepted.
- **Cost** per call: one process, one vault read, one parse of `rules.json`, detection (under 5 ms
  for a few KB). Task 1.2 measures a 100 KB and a 1 MB text.

## Migration

None: no `rules.json`, `deny` namespace or `qsm-rules` key exists, and a missing `rules.json` is the
empty rule set. Text with no marker and no `deny` entry masks as before on the doors that exist.

## Open Questions

- Whether a third action `allow` is wanted: deleting a false positive from the vault does not stop
  the next door finding and saving it again. It would not change these specs, only add an action.
