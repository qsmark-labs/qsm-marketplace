---
name: software-testing
description: "Use when deciding what behaviour to test and whether to generate cases, measure coverage, run mutants or prove a law. Triggers: design test cases, what should I test, how do I test this, unit or integration, mock or real, edge cases, boundary, coverage target, behaviour testing, fuzz tests, surviving mutants, co testovat, návrh testů. Test syntax belongs to the language skill."
---

# Software testing

## Before the first test

- Name the observable promise and who or what breaks if it fails. Prioritize wrong results,
  forbidden state changes, lost data, broken contracts, and failures that need recovery.
- Prefer the cheapest repeatable proof through the public interface. A one-off check suits one-off
  work. Keep an automated check for a promise that can regress and matters when it does.
- Keep assertions on outputs, errors, or durable side effects. Skip framework behaviour, trivial
  wiring with no decision, and cases already proved by a stronger test.

## Choosing the cases

- Split the input space into groups that should behave the same and test one value per group, since
  ten values from one group are one test run ten times.
- Bugs live at the edges: the last value in and the first value out (empty and one, zero and one,
  the maximum and one past it).
- For a lifecycle, test each move between states once and each forbidden move once (a paid invoice
  paid again). For combined conditions, write the decision table and test each row that matters.
- Unhappy paths are half the promises: test "X is impossible, they get Z" as carefully as "X, they
  get Y", because Z is where the user is angry.
- Design cases from the promise first and read the code second to add what the branches missed.
  The other order tests the implementation.

## Choosing the level

- Start with the real flow through the public CLI, handler, or hook. Use an integration test
  when the result depends on pieces or adapters working together.
- Use a unit test for an isolated rule the real flow cannot exercise cheaply, such as the many
  boundaries of a parser or state transition.
- Express important user flows as Given/When/Then through the same integration entry point.
  Use a Gherkin file when shared executable examples give reviewers a common vocabulary.
- Consider a formal proof for a stable invariant with a high cost of failure. If the proof is
  about a separate model, compare it with production on shared inputs because the proof covers
  the model. Keep the behaviour check for outcomes and effects outside its scope.
- Mock only the real external boundary: network, clock, file system, a paid API, something slow or
  non-deterministic. A test that mocks the class next door tests the mock's opinion of it.
- A fake (an in-memory repository, a clock you set) beats a mock, because a fake behaves like the
  thing and a mock replays a script that is wrong the day the thing changes.
- When pure logic sits in a unit and the database layer is thin, test the logic directly and the
  thin layer against the real database, because a mocked database proves nothing about the queries.
- One behaviour per test, not one `assert`. Three fields of one result are fine, two unrelated
  promises are not, because the first failure hides the second.

## What the test says

- The name is the promise and the case ("returns empty when the list has no active users"), so a
  failing name says what broke.
- Keep arrange, act, and assert visible. Write the expected result or invariant independently of
  the implementation.
- Each test sets up what it needs, cleans what it made, and does not depend on order.

## Generate inputs where the invariant lives

- For every unit and integration case, ask which input or state can vary and what must hold.
  Generate those variations once where the invariant lives, so one failure has one clear owner.
  Keep a fixed example for a named decision or regression so its expected outcome stays visible.
- In unit tests, generate values around domain boundaries. In integration tests, vary public
  payloads, CLI arguments, initial state, or operation sequences where components can disagree.
  Bound the run and preserve a seed or counterexample so CI stays fast and failures are replayable.
- For parsers and binary formats, use coverage-guided fuzzing when a target can cheaply explore
  many paths, because feedback can steer inputs into branches examples miss. Keep the smallest
  failing input so the regression is cheap to rerun.

## Coverage and mutation

- Read line and branch coverage where supported for both suites. Inspect missed paths in changed
  code to find missed promises, because executing a line says little about what the test asserts.
- Mutate production rules and integration wiring. Use the relevant unit and integration suites
  against those mutants to see whether assertions catch a change in behaviour. Use changed-code
  runs for fast feedback and full-scope CI runs to catch gaps elsewhere.
- Triage surviving mutants as a missing test or assertion, an equivalent change, or behaviour the
  product permits. Verify timeouts and baseline failures separately so a broken run cannot be
  mistaken for a useful assertion. Use the smallest assertion that catches a meaningful survivor.
- Name tool limits and unmeasured code so the report states where its evidence ends.

## When a test fails

- Read what it says before touching code or test. Either the code is wrong (fix it), the test is
  wrong (fix it and say why), or the promise changed (change the test on purpose and name it).
- Make a test pass by fixing the cause. Loosening an assertion, adding a retry or catching the
  exception hides the bug it caught. A test that fails only sometimes goes to the debugging skill.
- A bug that escaped gets a check that reproduces it through the real path, only when it can come
  back.

## Red flags

- When a suite has unit tests and no check that runs the flow end to end, add the flow check,
  because the pieces are proven and the product is not.
- When a test asserts only that a mock was called, or has no assertion, replace it with one on the
  result, because it tests your opinion of the code.
- When setup is longer than the test, look for a hard-to-use interface or the wrong level, because
  the test is reporting a design problem.
- When tests break on every refactor, move them to the behaviour, because they pin the
  implementation.
- When one giant end-to-end test checks everything, split by promise, because when it fails nothing
  is diagnosed.
- When a test sleeps, inject the clock, because time is a hidden dependency that makes the test slow
  and flaky.
- When a test depends on the machine ("works on mine"), name the dependency and remove it.

## Say it in the reply

- Name the promises each proposed test proves and which failure would justify an extra check.
