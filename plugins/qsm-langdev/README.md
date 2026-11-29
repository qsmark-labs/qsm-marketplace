# qsm-langdev

Per-language quality checks for one developer and their agent: did this change make the tree's
findings worse than the reference commit.

## Why it exists

An agent cannot see the quality of what it wrote until something outside it
measures it, and by then the session is usually over. qsm-langdev exists so
the measurement happens inside the session, at the moment a file lands and
again before the agent hands the work back, for the language of the file and
for the shape of the whole tree. It never scores a tree alone; it compares the
tree being shipped against the tree it replaces, so the only question it ever
answers is whether this change made things worse. It refuses to be a linter
run for its own sake, a stored score, or a gate that blocks without saying
where. It is the floor under every other plugin's promise of quality; without
it, "the agent checked its work" is a sentence, not a fact.

## What you get

| Kind | Name | What it does |
| --- | --- | --- |
| CLI | `qsm-langdev` | 10 verbs, see [USAGE.md](USAGE.md) |
| Hook | `tool.call` on Bash | Denies `git commit --no-verify`, `git push --no-verify`, and an agent's `QSM_LANGDEV_ALLOW` |
| Hook | `tool.call` on Write, Edit, NotebookEdit | Fixes the file, then checks it in place against the project's rules and tells the model that file's findings. No tree, no HEAD, no branch. Never blocks |
| Hook | `Stop`, `SubagentStop` | Blocks the stop of the main agent or a subagent when the staged tree got worse than the agent's start commit, at most 3 times; names unstaged and untracked files |
| MCP server | `sentrux` | Architecture queries over the tree: scan, health, dsm, check_rules, test_gaps |

## Install

```bash
claude plugin install qsm-langdev@qsm-marketplace
qsm-setup install qsm-langdev
qsm-langdev init --profile general
```

`qsm-setup install` compiles `qsm-langdev` and the stop gate hook, and builds a patched `sentrux`
with `cargo` (minutes) when it is absent. Details in [INSTALL.md](INSTALL.md). `init` writes the
profile's per-tool configs and records the repository's languages in `.qsm-langdev/gates.json`.

## Use

```bash
qsm-langdev doctor                                   # which checker binaries are missing
qsm-langdev check                                    # the staged content against HEAD
qsm-langdev check --against main --at pre-push       # the commits since main, at the pre-push targets
qsm-langdev install                                  # write the pre-commit and pre-push git hooks
```

The edit hook, the stop gate, and the installed git hooks do nothing in a repository that never ran
`qsm-langdev init`. `check` there says so and exits.

Which languages a repository gates on is that repository's choice, kept in
`.qsm-langdev/gates.json`: `qsm-langdev languages add py` opts one in, `languages remove py` takes
it out. A language plugin such as qsm-langdev-py is only the skill that teaches an agent the
language; uninstalling it changes no gate, so stay installed and remove the language from the
project that does not need it.

## Caveats

- Every point has a target per checker, and a timeout that stops a run: edit 5 s and 7.5 s (one
  shared deadline inside the engine's 10 s hook budget), pre-commit 30 s and 5 min, pre-push 1 min
  and 5 min, ci 10 min and 20 min. A run over target prints `slow: <checker> X s at <point>,
  target Y s` and never fails; `qsm-langdev doctor` names a checker whose median over its last 10
  runs is over target.
- Every comparison scores staged and committed content only, never an unstaged change. The commit
  gate compares the index against HEAD, the stop gate against the agent's start commit, and a push
  compares each pushed commit against the code it lands on (the branch's remote tip, or where a new
  branch was cut from).
- A commit or push blocks on a worse tree, a missing checker or config, and a run that could not be
  measured; the stop gate blocks only on a worse tree and warns on the others. A checker with
  nothing to compare against is skipped and reported, never blocking.
- Every checker with a safe fix mode is fixed before the check, on an edit and on staged files at
  commit. A staged file with unstaged changes is not fixed at commit; the block names it.
- A file `.gitattributes` marks `linguist-generated` or `export-ignore` is not scored by the quality
  checkers or `structure`; the security scanners and the secrets, entropy and denylist gates still
  read it.
- No warnings and no suppression comments: a rule fails or is off.
- A missing checker binary or missing scaffolded config fails `check`; `qsm-langdev doctor` names
  what to install.
- To let one measured regression pass, type it yourself in the prompt:
  `! QSM_LANGDEV_ALLOW="<why>" git commit`. An agent's allow and `--no-verify` are denied in a
  session.
- semgrep scans the changed files with its community engine at every point; the Pro engine's
  cross-file run belongs to the `ci` point, whose CI job is not built yet: nothing runs `ci`
  today, and `check --at` takes `pre-commit` and `pre-push`.
- Everything else: `qsm-langdev --help`.

## Testing

Projects own their test commands and CI jobs. Pick the stack for the language being tested.
Generate inputs in unit or integration tests at the level that owns the invariant.

| Language | Unit | Integration and behaviour | Generated inputs | Mutation | Coverage |
| --- | --- | --- | --- | --- | --- |
| TypeScript / JavaScript on Bun | `bun:test` | `bun:test` through the public entry point. [feats](https://github.com/Questi0nM4rk/feats) for shared Gherkin scenarios. | [fast-check](https://fast-check.dev/docs/introduction/what-is-property-based-testing/) | [StrykerJS](https://stryker-mutator.io/docs/stryker-js/configuration/) command runner calls `bun test`. | [`bun test --coverage`](https://bun.sh/docs/test/code-coverage) for line and function coverage |
| Python | `pytest` | `pytest` with real adapters in isolated fixtures. [pytest-bdd](https://pytest-bdd.readthedocs.io/en/latest/) for Gherkin. | [Hypothesis](https://hypothesis.readthedocs.io/en/latest/) | [`mutmut run`](https://mutmut.readthedocs.io/en/latest/) with pytest. Use WSL on Windows. | [pytest-cov](https://pytest-cov.readthedocs.io/en/latest/) with `--cov=PACKAGE --cov-branch` |
| C# / .NET | xUnit | xUnit with the real host or adapter. [Reqnroll](https://docs.reqnroll.net/latest/) for Gherkin on xUnit. | [FsCheck](https://fscheck.github.io/FsCheck/QuickStart.html) | [`dotnet stryker`](https://stryker-mutator.io/docs/stryker-net/introduction/) with the relevant test projects | [Coverlet](https://github.com/coverlet-coverage/coverlet) with `dotnet test --collect:"XPlat Code Coverage"` when using VSTest |
| Rust | `cargo test` with module tests | `cargo test` with tests in `tests/` through the public API or CLI. Name scenarios by the expected behaviour. | [proptest](https://altsysrq.github.io/proptest-book/intro.html). [cargo-fuzz](https://rust-fuzz.github.io/book/) for coverage-guided parser or codec targets. | [`cargo mutants`](https://mutants.rs/) | [`cargo llvm-cov`](https://github.com/taiki-e/cargo-llvm-cov) |
| POSIX shell / Bash / zsh | [ShellSpec](https://github.com/shellspec/shellspec) with the target shell | ShellSpec or a subprocess test that asserts exit status, output, and effects | Generate arguments, paths, or stdin with fast-check in `bun:test` or Hypothesis in pytest. Use the same inputs for the unit or CLI boundary that owns the rule. | No recommended automatic mutator. Verify one meaningful change at a time in a scratch copy. | [kcov](https://github.com/SimonKagstrom/kcov) for Bash. For POSIX shell or zsh, track named scenarios when line coverage is unavailable. |
| fish | `bun:test` or pytest invokes isolated `fish` to source and call the function. | Run the script with `fish` from `bun:test` or pytest and assert exit status, output, and effects. | fast-check or Hypothesis drives the selected test level through a subprocess. | No recommended automatic mutator. Verify one meaningful change at a time in a scratch copy. | Track named scenarios when line coverage is unavailable. |

- Check which processes emit coverage. A report from the parent test runner may omit code reached
  only through a CLI child. Enable subprocess collection where supported and check that exercised
  production files appear in the report.
- Check which production files and suites the mutation run sees. For StrykerJS with the command
  runner, set `coverageAnalysis: "off"` and call the relevant Bun tests. If tests spawn the CLI,
  verify that a known mutation in that child reaches the tests and fails a meaningful assertion.
- Keep the normal suite fast with bounded generated cases. Put longer fuzz campaigns and full
  mutation runs in separate CI jobs. Keep failures replayable.

### Gherkin scenarios and Bend 2 laws

- Use a named integration test for developer-owned behaviour. Use Gherkin when people review the
  examples together. The step definitions drive the public interface and assert what a user sees.
  [Gherkin reference](https://cucumber.io/docs/gherkin/reference/)
- Consider Bend 2 for a pure rule with a stable invariant and a clear benefit from proving it for
  every input. Put the claim in `LAWS.bend` and its proof in `PROOF.bend`. Run
  `bend PROOF.bend --verdict` and require all proofs to check. The verdict checks translated Bend
  terms, so keep the claim and its assumptions reviewable. The guide documents this command.
  The marketplace has yet to run it.
  [Bend guide](https://github.com/bendlang/bend/blob/main/guide/GUIDE.md)
- Keep a scenario through the real entry point for wiring, external effects, and failure handling.
  A proof of a separate model establishes the model's law. Compare the model's output with the
  production output on the same generated inputs to check that the two agree on those inputs.

#### Example: a finding that moves the verdict

The test "A fix does not offset a new finding elsewhere" removes two findings from `a.txt` and
adds one to `b.txt`. The total drops from two to one, yet the verdict fails and identifies the
new finding in `b.txt`. [Comparison tests](lib/compare.test.ts)

A CLI behaviour scenario can check the same report through `qsm-langdev check`.

A candidate Bend law can cover the narrower identity rule. Given measured finding counts
keyed by identity and normalized paths, a key with a higher current count contributes the
positive difference to the count of new findings. Compare this count with the corresponding
TypeScript result on shared generated inputs if a pilot makes the internal comparison available
to the test. The full verdict also uses total and per-path counts. The CLI scenario exercises the
combined verdict and reporting.

The Bend guide documents ES-module output for pure definitions. The marketplace has yet to
verify that import under Bun. For an experiment, pin a Bend version, check that the generated
module imports, and verify the value representation before comparing results. Keep normal
coverage and mutation checks on the host code and any adapter.
