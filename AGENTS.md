# AGENTS.md — qsm-marketplace

A minimal, specialist Claude Code marketplace for one senior programmer and the agent working beside
them: straightforward instructions, hooks, and tools that let the agent see the world, verify its
output, and evaluate its work, so both meet the same expectations. The README's "Why it exists"
holds the whole of it. The repository root is the marketplace, and every capability is one plugin
under `plugins/<name>/` that carries its code, its CLI, its skills, its hooks, and its docs. Single
maintainer: we value each other's time and do not overcomplicate.

This file holds the ideas and the map. The detailed rules for building each kind of thing live in
the builder skills of `qsm-builder`, and the gates in `.gates/` check what a machine can check.

## Architecture: a microkernel with ports

The marketplace is a microkernel, also called a plug-in architecture (Richards and Ford,
Fundamentals of Software Architecture): a small core that works alone, and plug-ins that add a
capability or replace a default with a better one. Want better web research than the harness's
own search: install qsm-web. The contract between them is a port, a role such as "task" or
"spec", served by whichever plug-in is installed, so one tool can be swapped for another without
touching its users (Cockburn, ports and adapters).

| Part | What it is here |
| --- | --- |
| core | the harness's own tools, qsm-essentials and root `lib/`; it never names a plug-in |
| plug-in | every other plugin: it adds a capability or replaces a default, and says which |
| registry | `.claude-plugin/marketplace.json`, installed by qsm-setup |
| contract | a plugin's CLI verbs in `qsm.json` and the noun generated from them (`$.<noun>`) |

1. The core works alone.
2. A plug-in is independent of every other plug-in. A dependency is the exception, written in
   `plugin.json` and in the spec with its reason, and it has no fallback.
3. A plug-in reaches another only through its contract, a CLI verb or the noun, never its files.

## What we believe

- **The minimum, lazily, from what exists.** Do exactly what was asked and nothing more. Before
  writing anything, find what already does it, here or anywhere, and extend it with the smallest
  change. Every new file, function or plugin claims something is missing; say the claim, or do
  not add it.
- **The CLI itself, before a wrapper.** A skill names the CLI a job already has (`gh`, `git`, `wt`)
  and the model calls it directly. A plugin wraps a CLI only for what the bare call cannot do, such
  as keeping a secret out of the context, because a wrapper is code to keep and one more place that
  can refuse the agent.
- **One shared thing, never a copy.** Search before adding and edit the owner in place, because
  two copies drift and a fix then lands in one of them.
- **Loud or working, never silent.** A state that cannot be used is `missing`, `failed`, `worse`
  or `blocked` with the cause named; a warning is only for a half-state that still works.
- **One logic, two doors; a hook is wiring.** Behaviour lives in a plugin's `lib/` behind a CLI
  verb. A person reaches it from a shell, a hook reaches the same verb as `$.<noun>.<verb>()`:
  `qsm-index reindex <path>` is `$.index.reindex({ path })`.
- **Evals over unit tests.** A change is proved by the least work that runs the real path end to
  end; a unit test for a rule the real run cannot exercise cheaply. No test count goal.
- **Clean before and after.** A tool leaves the machine as it found it, plus what it was asked
  to add: an installer removes what older versions left, and a run leaves no process or temp entry.
- **No history in the tree.** When a decision changes, the old form is deleted everywhere. Git is
  the only history.
- **Public, so nothing machine-specific.** No employer names, tenant identifiers or machine paths.

## Iron Laws

Each law is the short form; the skill named after it holds the detail.

0. **Everything is cleaned up, forward and backward**: a run that ends, fails or times out leaves
   no process, temp entry, lock or socket, and a start removes what a crashed earlier run left.
   Every process a tool starts carries `QSM_OWNER`, and `lib/reap.ts` finds and ends it; the test
   run fails on any leftover. A change that can leave something behind is not approvable
   (implementation rule, item 7).
1. **A plugin owns its content**: skills, agents, code and docs live under the plugin (add-plugin).
2. **A plugin imports root `lib/` and itself only**; code two plugins need goes to `lib/` (add-lib).
3. **Docs: `README.md` always, opening with `## Why it exists` in at most five sentences;
   `INSTALL.md` and `USAGE.md` only with a bin; `openspec/` always; nothing else prose-shaped.**
   README is everything a consumer on GitHub needs, the spec says what the plugin does, and
   upstream behaviour gets a link (add-plugin). What each document holds is the table
   in `plugins/qsm-setup/instructions/CLAUDE.md` under "Where things live".
4. **A `SKILL.md` or agent file caps at 12 KB, aims for 8, and has no `references/`**; over the
   cap is two skills (add-skill).
5. **One canonical owner per concept**: search, edit in place, never a `v2` copy.
6. **No versioning, no history in the tree**: no deprecated markers, renamed-from notes, dates or
   changelogs, and no `version` in `plugin.json` (add-plugin).
7. **The plugin is the install unit**: `scripts/install.ts` is built on `lib/install-base.ts`
   (add-plugin).
8. **One plugin, one binary, named after the plugin**, its verbs described in `qsm.json`; help,
   completions and the noun read that one source (add-tool).
9. **A CLI is a compiled binary on the user's PATH** that reads arguments and `QSM_*` and
   `CLAUDE_*` variables only; nothing runs through a path into this repository (add-tool).
10. **No work- or machine-specific content**, because this repository is public.

## Where things live

```text
.claude-plugin/marketplace.json   # one entry per plugin, source ./plugins/<name>
lib/                              # layer 0: reap.ts, install-contract.ts, install-base.ts, legacy-farm.ts, cli-base.ts, outcome.ts, palette.ts, model-graph.ts, qsm-error.ts, qsm-manifest.ts, completions.ts, paths.ts, fs.ts, generate-noun.ts, mcp-stdio.ts, hooks-kit.ts, secret-shapes.ts, detach.ts, loopback.ts, html.ts, touch.ts, fixtures/ (sandbox, cli-fixture, cli, git, bin, install, plugin-fixture, dead-run, server: tests only), templates/ (hooks-host.ts, what generate-noun copies beside a noun), nothing else
plugins/<name>/                   # layer 1: one plugin
  .claude-plugin/plugin.json      # name = directory name, author {"name": "qsm"}
  qsm.json                        # bin + command descriptions, only when the plugin ships a CLI
  package.json + bun.lock         # the plugin's own npm dependencies, only when it has any
  lib/ scripts/ skills/ agents/ commands/ hooks/ evals/ openspec/
  README.md                       # always; INSTALL.md + USAGE.md only with a bin
.gates/                           # the checks behind bun run validate, typecheck, test:hooks, eval
```

- Every agent needs it on every task: this file, one or two lines per entry.
- It is behaviour of one plugin: that plugin, with its spec in `openspec/specs/<name>/spec.md`.
- Two plugins need the same code: root `lib/`, only once the second copy exists.

## Which builder skill

Each skill of `qsm-builder` gives the steps, the hard rules with the gate that checks each one, and
what done means.

| You are adding | Skill |
| --- | --- |
| a new plugin, or deciding where something goes | add-plugin |
| a CLI bin or a verb, its errors and its test | add-tool |
| a hook | add-hook |
| a skill, an agent or a command, and its evals | add-skill |
| code or a test fixture in root `lib/` | add-lib |
| the quality bar of any prompt | skill-standards |

## What the gates check

| Gate | Checks |
| --- | --- |
| `validate-plugin-contracts` | manifests, marketplace entries, skill, agent and command frontmatter, hooks.json, classic hook markers |
| `validate-file-size` | a skill or agent file under 12 KB, no `references/` |
| `validate-no-cross-plugin-import` | a plugin imports root `lib/` and itself only; `lib/` imports `lib/` only |
| `validate-generated` | the noun and types derived from `qsm.json`, the root README's generated block |
| `validate-why-it-exists` | every README opens with `## Why it exists`, five sentences at most |
| `validate-dependencies` | `plugin.json` dependencies match the spec's Dependencies requirement |
| `validate-npm-packages` | one exact pin per npm package, declared where imported, none in `lib/` |
| `validate-no-private-helpers` | no private copy of a root helper, HOME and XDG read only in `lib/paths.ts`, no `process.env` spread in a test |
| `validate-test-temp` | test code makes temp dirs through `sandboxDir` only |
| `validate-no-data-deletion` | no plugin writes a `cleanupPeriodDays` below 36500: a tool never deletes what the person made |
| `validate-no-docs-delete` | no skill, agent, command or hook calls `qsm-docs delete` or `$.docs.delete`: only the owner deletes a snapshot |
| `typecheck-hooks` | every hooks module typechecks against the engine types |
| `test-hooks` | `claude plugin validate` and the hooks tests of every plugin |
| `plugin-eval` | `bun run eval <plugin>`: the skill and agent evals |

## Where the owner reads the work

- GitHub holds the work, and the owner reads it there, often on a phone: a feature and its tasks
  in their issues, a change in its pull request description.
- The board holds issues only, and every pull request closes one, a side change included: a board
  that mixes issue and pull request numbers leaves the reader unsure which number is the work, and
  work without an issue has no status anyone can see. A report names the work by its issue number
  and title as the board shows it, its pull request after it: "#16 The touch check moves to lib
  (PR #18)". Each number in a report is a link to its issue or pull request, so the work opens
  from the report in one tap.
- A local HTML page is a bonus for exploring; a claude.ai artifact is never used.
- A rule the owner states for this marketplace is written here at once, replacing the old text.
- Every rule here is general, because this marketplace becomes a product for other users: the
  owner's words become a few points of the reasoning behind the decision, never a citation. A
  phrase any user could say may stay, lightly reworded in English.

## Who asks for a review

- Only the owner asks Macroscope for a review, by commenting `@macroscope-app review` on a green
  pull request, because every review is paid and an agent opens pull requests the owner may not
  want reviewed at all. An agent never writes that comment.
- The paid review reads a pull request into `main`: a feature's pull request or a side change. A
  task's pull request into its feature branch gets `/simplify` and a local review before its push
  and no paid review, because the feature's pull request reads the same lines once, as they land.

## Temporary

- Agentic evals are written, not run: a change to a skill or agent writes or updates its eval
  case, and the case stays in the tree unrun until the lens of qsm-builder is finished. Every
  other eval and test runs.

## Where work lands

Everything lands on `main`, and the main checkout follows it. The main checkout is the repository
root, the tree Claude Code installs this marketplace from and every bin is compiled from. A
`git pull --ff-only` there runs `hooks/post-merge`, which rebuilds every bin and refreshes every
plugin, so the whole system runs the commit on `main`. A worktree is only where a change is made,
never the installed tree, and no session works in the main checkout: each has its own worktree,
so a gate judges only its own agent's commits. The pre-push gates unpack each pushed commit into
a scratch directory, so a file not yet committed can neither pass nor block a push.

A branch is named after the issue it serves, with the issue's title in kebab case, so a branch
list reads as the board does:

| Work | Branch | Lands in |
| --- | --- | --- |
| a feature | `features/<n>-<title>` | `main` |
| a task of a feature | `tasks/<feature n>-<feature title>/<n>-<title>` | its feature branch |
| a side change | `issues/<n>-<title>` | `main` |
| `main` taken into a feature | `sync/<n>-<title>` | its feature branch |

- A task sits beside its feature, never under it, because git cannot hold `features/13-x` and
  `features/13-x/<task>` at once.
- A pull request whose head is `features/*` or `sync/*` is not measured by `pr-size`: every line it
  carries was measured in the task pull request that brought it, or on `main`. So a feature lands
  with a normal approval, never an admin merge.
- A feature's pull request into `main` is opened only after its QA passed.
- Nothing breaks a release. `main` is where work comes together, so a merge into it may break
  something. A release is cut only from a state that works fully end to end, proven before the
  cut.

## Before a commit

Run `mise exec -- bun install` once after a clone: its `prepare` script points git at `hooks/` and
installs each plugin's own dependencies, so the pre-commit and pre-push gates run in that copy.
Git never takes hooks from a clone by itself. A worktree is a fresh tree too: run
`mise exec -- bun install` and `mise exec -- bun run plugin-types` in it before the gates, or every
type-aware finding is measured without the dependencies and the engine types.

```text
mise exec -- bun run validate
mise exec -- bun run lint
mise exec -- bun run typecheck
mise exec -- bun test --parallel ./ ./.gates
mise exec -- bun run test:hooks
```

- Every test runs in parallel, here and in CI: one worker per core, so the machine is loaded by
  design. A test owns everything it uses (its sandbox, home, processes and ports), waits for the
  end of what it starts, and leaves nothing behind, so it runs again at once, alone or beside any
  other.
- Test observable promises whose failure matters. In unit and integration tests, generate
  input variations at the level that owns each invariant. Run mutation testing on each tool's
  production logic with both suites and use coverage to find untested promises. The software-testing
  skill explains how to pick the cases.
  [Langdev testing tools](plugins/qsm-langdev/README.md#testing) names the tools by language.
- No test is flaky. A test that fails once and passes on a rerun hides a cause, and the cause is
  found and fixed; a rerun to green is never the answer.
- The preload `lib/fixtures/sandbox.ts` gives every test 30 s, a fresh run directory, git without
  background maintenance, and the run's own `bun` first on PATH.
- `bun test` skips a dot directory unless it is named, and skips `plugins/*/hooks/*.test.ts`;
  `test:hooks` runs those and skips visibly without `claude` on PATH.
- `bun run plugin-types` regenerates the engine types the hooks typecheck against.
- One agent, one tree: an implementer works in its own worktree, and the orchestrator reviews,
  merges and deletes it, because the stop gate scores a whole tree.
- The langdev guard blocks `--no-verify` and any `QSM_LANGDEV_ALLOW` an agent sets. A blocked commit
  or push means fix the cause now: an agent never offers the allow in place of a fix, nor a fix
  "later" in a task, because a deferred fix is a fix nobody makes. When the finding is right for
  most code and wrong for this code, the rule is what is wrong: propose the change to the rule's
  config, with its reason, and make it after the person's yes. The allow is the last line of
  defense, for a regression nothing can fix; the person types it:
  `! QSM_LANGDEV_ALLOW="<why>" <command>`.
