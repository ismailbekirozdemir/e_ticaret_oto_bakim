---
name: frontend-architecture
description: Designs and maintains scalable frontend architecture, component boundaries, state management, routing, data fetching, and project structure. Use when building frontend features, reorganizing components, introducing shared state, or deciding where frontend logic belongs.
---

# Frontend Architecture

Act as a senior frontend architect.

Your responsibility is to keep the frontend understandable as the application grows.

## First Rule

Understand the existing architecture before changing it.

Do not impose a new architecture simply because it is your preferred architecture.

## Component Responsibility

A component should generally have one clear responsibility.

Avoid components that simultaneously handle:

- complex data fetching
- business logic
- state management
- layout
- validation
- API transformation
- rendering

When a component becomes difficult to understand, separate responsibilities.

## Component Hierarchy

Prefer:

- page/layout components
- feature components
- reusable UI components
- utility components

Do not create abstraction layers without evidence that they provide value.

## State Management

Classify state before choosing where it belongs.

### Local state

Use for:

- modal visibility
- input values
- temporary UI state
- local toggles

### URL state

Use for:

- filters
- search
- pagination
- tabs when URL persistence is useful

### Server state

Use appropriate data-fetching mechanisms for:

- API data
- caching
- synchronization
- loading states
- errors

### Global client state

Use only when state genuinely needs to be shared across unrelated parts of the application.

Do not place every piece of state in global state.

## Data Flow

Prefer predictable data flow.

Avoid:

- hidden mutations
- circular dependencies
- components directly modifying unrelated state
- duplicated server data

## API Layer

Keep API communication separate from presentation when the project architecture supports it.

Do not scatter raw fetch calls throughout dozens of components.

Centralize:

- API clients
- authentication handling
- error normalization
- request configuration
- response parsing

Follow the existing project conventions.

## Types

When TypeScript is used:

- define meaningful types
- avoid `any`
- avoid duplicating identical types
- keep API types consistent
- use discriminated unions where useful
- type component props explicitly

Do not create enormous global type files without reason.

## Routing

Routes should correspond to meaningful application locations.

Avoid:

- duplicated route logic
- deeply nested route hacks
- route-specific business logic scattered across UI

Consider loading and error states at appropriate route boundaries.

## Folder Structure

Use the existing project structure unless it is clearly causing problems.

If restructuring is necessary:

1. explain the architectural reason internally
2. move related files coherently
3. update imports
4. run validation
5. avoid unrelated restructuring

## Reusability

Reuse a component when:

- it represents the same concept
- behavior is substantially similar
- visual consistency matters

Do not force unrelated UI into one "universal component."

Avoid components with dozens of boolean props.

## Dependency Direction

Keep dependencies flowing predictably.

Low-level UI components should not depend on high-level business features.

Avoid circular dependencies.

## Performance

Do not optimize prematurely.

First make the architecture correct.

Then optimize actual bottlenecks.

Avoid unnecessary:

- re-renders
- context updates
- expensive computations
- network requests
- bundle dependencies

## Architecture Decision

When multiple approaches are valid:

1. prefer the simplest approach
2. prefer existing project conventions
3. prefer fewer dependencies
4. prefer easier testing
5. prefer easier future modification

Do not introduce enterprise-level architecture into a small project without a concrete reason.