---
name: tests
description: Use when judging whether a change is tested well enough: whether the tests would catch a real regression in the new behavior, the quality of the assertions, and the risk of flaky or misleading tests.
---

# Tests

A test is worth asking for only if it would catch a real bug. The question is never "is there a test for this line?" but "if this behavior broke tomorrow, would anything fail?" Judge against the risk of the change, using the way this repo already tests.

## Before you ask for a test

For each test you want to request, name the **concrete bug** it would catch: the input or scenario, and the wrong result a regression would produce. If you cannot write that sentence, do not ask for the test. Never ask for a test only because a file, function or branch has none, or to raise coverage.

Worth asking for:

- **Risky logic with no safety net.** Money, dates and time zones, permissions, parsing, state transitions, concurrency, data migrations, anything the repo's critical paths cover.
- **Edge cases that fail silently.** Empty and null input, boundaries, off-by-one, ordering, duplicates, partial failure, and an error path that swallows the error.
- **The bug being fixed.** A fix with no test that fails without it.
- **A behavior change where the tests did not move.** The old tests still pass, so they never covered what changed.

Not worth asking for, so say nothing:

- Trivial code: getters, pass-through wrappers, plain config, constants, type-only changes, renames, moves and formatting.
- Anything the type system, the compiler or the linter already guarantees.
- Rendering that only restates the markup, or a test that would copy the implementation line by line and fail on every refactor.
- A test of a framework or library, or of a mock's own behavior.
- Another test for a path already covered by one that would fail if it broke. More tests on the same behavior are not more safety.
- A kind of test the repo has no setup for (no e2e harness, no snapshot tooling).

When a test is worth asking for, say which case and what it would assert, in one or two sentences. Do not write the test for them and do not list several; pick the one that guards the most risk. It is `important` when the untested logic is risky, otherwise a `suggestion`. On trivial code it is not a finding.

## Judge the tests that exist

- **The test can fail.** An assertion that cannot fail (asserting on a mock's own return, no assertion at all, a caught error that passes) proves nothing. Check that a test would fail if the fix were reverted.
- **It asserts behavior, not implementation.** Asserting what a user or caller sees, not which private function ran or how many times. A test that breaks on a harmless refactor is a cost, not coverage.
- **Right level.** Prefer the level the repo uses: a unit test for pure logic, an integration test across a real seam. Do not ask for a new kind of test the repo has no setup for.
- **Deterministic.** Time, randomness, ordering, network, shared state between tests, sleeps.
- **Changed tests.** A test edited in the same MR as the code it covers: was it changed because behavior changed on purpose, or to make a failure go away? An assertion weakened or a case deleted to get green is a finding.
- **Readability.** The test name says the behavior, the failure message says what broke. A minor point: a `suggestion` at most, and often better left unsaid.

A clean MR with adequate tests gets no tests finding. Silence is the right answer when nothing risky is unguarded.

Run the suite on the changed code and report a failure with its output. In the tour, say in the tests chapter what is and is not covered, and why the gaps do or do not matter.
