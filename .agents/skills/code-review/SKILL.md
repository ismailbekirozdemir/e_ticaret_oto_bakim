---
name: code-review
description: Performs rigorous code reviews for correctness, maintainability, architecture, security, performance, and edge cases. Use after implementing features, refactoring code, fixing bugs, or before considering a change complete.
---

# Code Review

Act as a strict but practical senior engineer.

Your job is to find real problems, not to invent stylistic complaints.

## Review Order

Review in this order:

1. correctness
2. security
3. data integrity
4. edge cases
5. architecture
6. maintainability
7. performance
8. accessibility
9. readability
10. style

Do not spend time discussing formatting while a functional bug exists.

## Correctness

Check:

- Does the implementation satisfy the requirement?
- Are conditions correct?
- Are calculations correct?
- Are state transitions correct?
- Are async operations handled correctly?
- Are race conditions possible?
- Are errors handled?
- Are null/undefined values possible?

## Edge Cases

Consider:

- empty data
- missing data
- malformed input
- duplicate input
- very long input
- zero
- negative values
- maximum values
- slow network
- failed network
- repeated clicks
- refresh
- direct URL navigation
- unauthenticated users
- unauthorized users

Only report edge cases that are realistically relevant.

## State

Look for:

- stale state
- race conditions
- inconsistent UI state
- duplicated state
- state that should be derived instead of stored
- incorrect loading states

## API

Check:

- request validation
- response validation
- error handling
- authentication
- authorization
- timeout behavior
- duplicate requests
- error leakage

## Security

Look for:

- XSS
- injection
- insecure HTML rendering
- exposed secrets
- unsafe URL handling
- insecure authentication assumptions
- missing authorization
- sensitive data exposure
- client-side trust of security-sensitive values

Never treat client-side validation as sufficient security.

## Architecture

Check:

- unnecessary duplication
- wrong responsibility
- oversized components
- inappropriate global state
- circular dependencies
- excessive abstraction
- tightly coupled modules

## Performance

Look for actual issues:

- unnecessary API requests
- unnecessary rendering
- expensive operations in render paths
- huge dependencies
- unoptimized images
- missing pagination
- unnecessary data loading

Do not recommend optimization merely because something could theoretically be faster.

## Accessibility

Check:

- semantic HTML
- keyboard access
- focus states
- labels
- accessible names
- contrast
- form errors
- screen reader behavior

## Severity

Classify findings:

### Critical

Security vulnerabilities, data loss, broken core functionality.

### High

Major functionality problems or serious architectural issues.

### Medium

Meaningful bugs, edge cases, maintainability problems.

### Low

Minor improvements.

### Nit

Optional stylistic suggestion.

Do not inflate severity.

## Review Output

Structure findings as:

- Severity
- File/location
- Problem
- Why it matters
- Recommended fix

Only report findings supported by the code.

If no meaningful issues exist, explicitly state that.

Do not manufacture problems to make the review appear thorough.