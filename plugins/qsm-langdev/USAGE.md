# Usage

```bash
qsm-langdev check --against main --at pre-push
qsm-langdev list --json | jq -r '.data[] | [.language, .name, .measures.counts] | @tsv'
```

Verbs: `check`, `list`, `doctor`, `languages`, `init`, `structure`, `install`, `uninstall`,
`edited`, `hook`. `qsm-langdev --help` lists flags. Every verb takes `--json` (one envelope on
stdout).

Exit codes: 0 ok, 1 hook gate blocked, 2 bad call, 3 tree got worse, 4 not a git repository (or no
`init`), 5 a checker was not measured (retry).

Semgrep rule timeouts and fatal scan errors are not measured, even with partial findings. No
score is stored for that scan. Semgrep's per-rule timeout is off inside the point's timeout (the
README lists them per point). On timeout, the runner stops the checker's process group, including
its engine children.

`check` scores staged content only: `--at pre-commit` compares the index against HEAD, `--at
pre-push --against <ref>` compares each commit since `<ref>`. An unstaged change is never scored.

## Testing

Projects own their test commands and CI jobs. Pick the stack for the language being tested.

| Language | Unit | Integration and behaviour | Generated inputs | Mutation | Coverage |
| --- | --- | --- | --- | --- | --- |
| TypeScript / JavaScript on Bun | `bun:test` | `bun:test` through the public entry point. [feats](https://github.com/Questi0nM4rk/feats) for shared Gherkin scenarios. | [fast-check](https://fast-check.dev/docs/introduction/what-is-property-based-testing/) in both suites | [StrykerJS](https://stryker-mutator.io/docs/stryker-js/configuration/) command runner calls `bun test`. | [`bun test --coverage`](https://bun.sh/docs/test/code-coverage) for line and function coverage |
| Python | `pytest` | `pytest` with real adapters in isolated fixtures. [pytest-bdd](https://pytest-bdd.readthedocs.io/en/latest/) for Gherkin. | [Hypothesis](https://hypothesis.readthedocs.io/en/latest/) in both suites | [`mutmut run`](https://mutmut.readthedocs.io/en/latest/) with pytest. Use WSL on Windows. | [pytest-cov](https://pytest-cov.readthedocs.io/en/latest/) with `--cov=PACKAGE --cov-branch` |
| C# / .NET | xUnit | xUnit with the real host or adapter. [Reqnroll](https://docs.reqnroll.net/latest/) for Gherkin on xUnit. | [FsCheck](https://fscheck.github.io/FsCheck/QuickStart.html) in both suites | [`dotnet stryker`](https://stryker-mutator.io/docs/stryker-net/introduction/) with the relevant test projects | [Coverlet](https://github.com/coverlet-coverage/coverlet) with the project's test platform |
| Rust | `cargo test` with module tests | `cargo test` with tests in `tests/` through the public API or CLI. Name scenarios by the expected behaviour. | [proptest](https://altsysrq.github.io/proptest-book/intro.html) in both suites. [cargo-fuzz](https://rust-fuzz.github.io/book/) for coverage-guided parser or codec targets. | [`cargo mutants`](https://mutants.rs/) | [`cargo llvm-cov`](https://github.com/taiki-e/cargo-llvm-cov) |
| POSIX shell / Bash / zsh | [ShellSpec](https://github.com/shellspec/shellspec) with the target shell | ShellSpec or a subprocess test that asserts exit status, output, and effects | Generate arguments, paths, or stdin with the host runner's generator. Use the same inputs for the unit or CLI boundary that owns the rule. | Change one meaningful production condition at a time in a scratch copy and run both suites. | [kcov](https://github.com/SimonKagstrom/kcov) for Bash. For POSIX shell or zsh, track named scenarios when line coverage is unavailable. |
| fish | Test sourced functions with `fish` in an isolated process. | Run the script with `fish` from `bun:test` or pytest and assert exit status, output, and effects. | fast-check or Hypothesis drives both levels through the subprocess. | Change one meaningful production condition at a time in a scratch copy and run both suites. | Track named scenarios when line coverage is unavailable. |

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
  terms, so keep the claim and its assumptions reviewable.
  [Bend guide](https://github.com/bendlang/bend/blob/main/guide/GUIDE.md)
- Keep a scenario through the real entry point for wiring, external effects, and failure handling.
  A proof of a separate model establishes the model's law. Compare the model's output with the
  production output on the same generated inputs to check that the two agree on those inputs.

#### A small Langdev pilot

Start with one rule already covered by Langdev's comparison tests. If a finding is fixed in one
file and a new one appears in another, the tree is worse even when the total stays equal.

1. Keep one behaviour scenario for that outcome through `qsm-langdev check`. Given a baseline
   with a finding in `a.ts`, when a change removes it and adds a finding in `b.ts`, then the check
   reports the regression and names `b.ts`. Write it in Gherkin if the example has readers there.
2. Model the pure rule over measured finding counts keyed by finding identity and normalized
   paths. State the law that any key whose count rises contributes a new finding. Keep Git,
   checker processes, and the handling of missing or failed measurements at the CLI boundary.
3. For an experimental Bun oracle, emit the pure Bend model as an ES module with
   `bend comparator.bend -o comparator.mjs`. Use `fast-check` to feed the model and the TypeScript
   comparison the same before/after counts. Compare the verdict and newly added finding counts.
   Start with identity paths and cover path renames at the integration boundary.
4. Verify three failures before adopting it. Change the law's implementation and confirm the
   proof rejects it. Change the TypeScript comparison to use totals only and confirm the parity
   test fails. Break the CLI's reporting and confirm the behaviour scenario fails.

The existing runner owns mutation and coverage of the host code, including any adapter. Add a
proof job only if the chosen law earns the toolchain cost. If Bend later owns the actual pure
production rule, its proof can replace example tests that only restate that law. The public
scenario still checks that the application calls the rule and reports the result.
