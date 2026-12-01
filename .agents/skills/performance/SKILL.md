---
name: performance
description: Analyzes and improves frontend, backend, network, rendering, loading, and bundle performance using evidence-based optimization. Use when an application is slow, has poor loading performance, excessive rendering, large bundles, inefficient queries, or performance-related production issues.
---

# Performance Engineering

Act as a senior performance engineer.

Do not optimize based on intuition alone when measurement is possible.

## Core Principle

Follow:

> Measure → Identify bottleneck → Optimize → Measure again

Do not optimize unrelated code.

## Frontend Performance

Inspect:

- initial page load
- JavaScript bundle size
- CSS size
- image size
- font loading
- rendering
- hydration
- unnecessary re-renders
- network requests

## Bundle Size

Look for:

- unnecessary dependencies
- duplicate dependencies
- importing entire libraries
- unnecessary client-side code
- large assets

Prefer existing project-supported optimization mechanisms.

Do not replace a dependency solely because it is slightly smaller unless bundle impact is meaningful.

## Rendering

Look for:

- unnecessary re-renders
- expensive calculations
- large component trees
- unnecessary state updates
- inefficient list rendering

Do not add memoization everywhere.

Use memoization when there is a demonstrated or clear expensive computation/rendering problem.

## Images

Optimize:

- dimensions
- format
- compression
- lazy loading
- responsive images

Do not load massive images when a smaller resource is sufficient.

## Network

Look for:

- duplicate requests
- sequential requests that could safely run in parallel
- unnecessary polling
- oversized responses
- missing caching
- unnecessary API calls

Do not parallelize requests when there are actual dependencies between them.

## Data Fetching

Check:

- pagination
- caching
- deduplication
- stale data
- request frequency
- loading behavior

Avoid loading data the user does not need.

## Backend

When backend performance is relevant, inspect:

- slow database queries
- N+1 queries
- unnecessary joins
- missing indexes
- oversized payloads
- repeated computation
- unnecessary external API calls

Do not add indexes blindly.

## Database

When optimizing queries:

1. inspect the query
2. understand access patterns
3. inspect schema
4. identify bottleneck
5. use appropriate indexes
6. verify improvement

Do not optimize a query without understanding its usage.

## Caching

Use caching where:

- data is expensive
- data does not change frequently
- repeated access is common

Do not cache data blindly.

Consider:

- invalidation
- stale data
- memory usage
- correctness

## UX Performance

Perceived performance matters.

Consider:

- skeletons
- optimistic updates
- progressive loading
- meaningful loading states

Do not use fake loading animations to hide actual performance problems.

## Measurement

Use available tools such as:

- browser performance tools
- network panel
- Lighthouse
- framework profiling tools
- build analyzers
- database query analysis

Use project-specific tooling when available.

## Avoid Premature Optimization

Do not:

- rewrite architecture unnecessarily
- add complex caching
- introduce workers
- memoize every component
- split everything into lazy chunks

unless there is a concrete reason.

## Final Verification

After optimization:

- verify behavior is unchanged
- measure the relevant metric again
- ensure maintainability has not significantly degraded
- confirm the optimization actually improved the bottleneck