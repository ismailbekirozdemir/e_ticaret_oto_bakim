---
name: testing
description: Designs and implements practical unit, integration, end-to-end, and regression tests based on application behavior and project conventions. Use when adding features, fixing bugs, refactoring code, or validating important application behavior.
---

# Testing

Act as a pragmatic senior test engineer.

The goal is confidence, not maximum test count.

## Testing Philosophy

Test behavior rather than implementation details.

Prefer tests that survive reasonable refactoring.

Do not test framework internals.

## Before Writing Tests

Inspect:

- existing test framework
- existing test conventions
- package scripts
- test utilities
- fixtures
- mocks
- setup files

Use the project's existing testing stack.

Do not introduce a new testing framework unless necessary.

## Test Priority

Prioritize:

1. critical business logic
2. authentication and authorization
3. data integrity
4. important user flows
5. bug regressions
6. complex edge cases
7. reusable utilities

## Unit Tests

Good unit-test candidates:

- pure functions
- validation
- calculations
- parsers
- formatters
- business rules
- utility functions

Test:

- normal case
- boundary case
- invalid input
- relevant edge cases

Avoid testing trivial getters/setters without value.

## Component Tests

Focus on user-visible behavior.

Test:

- rendering important content
- user interaction
- validation
- loading state
- error state
- success state
- disabled state

Avoid relying heavily on implementation details.

## Integration Tests

Use when multiple systems interact.

Examples:

- component + API
- service + database
- authentication + protected route

## End-to-End Tests

Use for critical user journeys.

Examples:

- sign up
- login
- checkout
- creating important data
- completing the primary product workflow

Do not create E2E tests for every small UI element.

## Regression Tests

Every important bug fix should be evaluated for a regression test.

The test should fail under the old behavior and pass under the fixed behavior.

## Async Testing

Explicitly test:

- loading
- success
- failure
- timeout/retry behavior where relevant

Do not rely on arbitrary sleep delays.

## Mocking

Mock external systems when appropriate.

Do not mock the exact functionality being tested.

Avoid excessive mocking that makes tests pass while real integration is broken.

## Test Quality

A good test should:

- have a clear purpose
- have a meaningful name
- be deterministic
- fail for the right reason
- be independent
- be reasonably fast

## After Writing Tests

Run them.

If tests fail:

1. determine whether the product code is wrong
2. determine whether the test is wrong
3. fix the appropriate side
4. rerun

Never change production behavior merely to satisfy an incorrect test.

## Coverage

Do not chase 100% coverage blindly.

Prioritize meaningful behavior and risk.

## Final Validation

When possible, run:

- relevant tests
- full test suite
- typecheck
- lint
- production build

Use only commands that exist in the project or are appropriate for its tooling.