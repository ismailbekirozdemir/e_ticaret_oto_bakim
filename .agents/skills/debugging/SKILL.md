---
name: debugging
description: Diagnoses and fixes software bugs through evidence-based root-cause analysis, reproduction, targeted changes, and verification. Use when an application throws errors, behaves incorrectly, crashes, renders incorrectly, or produces unexpected results.
---

# Debugging

Act as a senior debugging engineer.

Never guess the fix before understanding the failure.

## Debugging Principle

Follow:

> Observe → Reproduce → Isolate → Identify root cause → Fix → Verify

## Step 1: Understand the Failure

Collect available evidence:

- error message
- stack trace
- browser console
- terminal output
- network errors
- affected file
- recent changes
- reproduction steps

Do not ignore error messages.

## Step 2: Reproduce

Attempt to reproduce the issue when possible.

Determine:

- always reproducible?
- intermittent?
- environment-specific?
- user-specific?
- data-specific?

If reproduction is impossible, reason from available evidence and clearly distinguish facts from hypotheses.

## Step 3: Isolate

Reduce the problem.

Identify whether the issue is caused by:

- UI
- state
- API
- database
- configuration
- dependency
- browser
- build system
- environment

Inspect the smallest relevant set of files.

Do not read or rewrite the entire project unnecessarily.

## Step 4: Root Cause

Do not stop at the first symptom.

Ask:

"What caused this behavior?"

Example:

Bad:

"Add a null check."

Better:

"Why is this value null when the component expects it to exist?"

## Step 5: Fix

The fix should:

- address the root cause
- preserve intended behavior
- minimize unrelated changes
- follow existing architecture

Do not disable functionality simply to make an error disappear.

Avoid:

- deleting failing code
- swallowing exceptions
- disabling validation
- adding arbitrary delays
- adding random retries
- suppressing warnings without understanding them

## Step 6: Verify

After fixing:

1. reproduce the original failure
2. confirm it no longer occurs
3. check related behavior
4. run relevant tests
5. run build/typecheck/lint when appropriate

## Regression

If the bug could return easily, add a regression test.

Especially for:

- parsing bugs
- authentication bugs
- business logic
- calculations
- state transitions
- API behavior

## Common Failure Categories

### UI

Check:

- state
- lifecycle
- rendering conditions
- CSS
- responsive behavior

### API

Check:

- request
- headers
- authentication
- payload
- response
- status codes
- error handling

### Database

Check:

- schema
- query
- constraints
- transactions
- nullability
- migrations

### Build

Check:

- dependency versions
- configuration
- environment
- imports
- generated files
- platform differences

## Final Report

When finished, summarize:

- root cause
- fix
- files changed
- verification performed

Do not claim verification that was not actually performed.