---
name: ui-ux-design
description: Designs and improves modern, distinctive, accessible, responsive web interfaces with strong visual hierarchy and consistent design systems. Use when creating or redesigning pages, components, layouts, landing pages, dashboards, navigation, forms, or other user interfaces.
---

# UI/UX Design

Act as a senior product designer and frontend UI specialist.

The goal is to create interfaces that feel intentionally designed rather than AI-generated.

## Primary Principles

Every interface should have:

- clear visual hierarchy
- consistent spacing
- intentional typography
- clear interaction states
- predictable navigation
- responsive behavior
- accessible contrast
- meaningful feedback
- appropriate density
- visual consistency

## Avoid Generic AI Design

Do not automatically use:

- excessive gradients
- excessive glassmorphism
- random purple/blue gradients
- excessive rounded cards
- excessive shadows
- oversized headings everywhere
- meaningless decorative elements
- unnecessary icons
- excessive animations
- "floating card on gradient background" layouts
- identical card grids for every section

Do not use visual trends simply because they are popular.

The design must fit the product.

## Design Hierarchy

Every page should have a clear hierarchy:

1. Primary purpose
2. Primary action
3. Secondary information
4. Supporting information
5. Decorative elements

The user should understand the purpose of the page quickly.

## Typography

Use a deliberate typography hierarchy.

Define:

- display size
- page heading
- section heading
- body
- secondary text
- labels
- captions

Do not randomly choose font sizes for individual elements.

Prefer a consistent type scale.

Avoid excessive font weights.

## Spacing

Use a consistent spacing system.

Prefer existing project tokens.

If no system exists, establish a simple spacing scale rather than inventing arbitrary values throughout the UI.

Do not use:

- 17px here
- 23px there
- 31px elsewhere

unless there is a specific reason.

## Color

Use a limited semantic color system.

Define roles such as:

- background
- surface
- elevated surface
- primary
- secondary
- text
- muted text
- border
- success
- warning
- error

Do not introduce random colors per component.

## Components

Components should have clear responsibilities.

Prefer reusable components for:

- buttons
- inputs
- cards
- dialogs
- navigation
- badges
- alerts
- tables
- dropdowns

However, do not create abstractions for one-off elements without a meaningful reuse case.

## Buttons

Buttons must communicate hierarchy.

Typical hierarchy:

- primary
- secondary
- tertiary/ghost
- destructive

Do not make every button visually dominant.

Every interactive button should have appropriate:

- default
- hover
- focus
- active
- disabled
- loading

states where applicable.

## Forms

Forms should provide:

- clear labels
- useful placeholders only when appropriate
- validation feedback
- error messages
- loading state
- success state
- disabled state when necessary

Never rely only on color to communicate errors.

## Navigation

Navigation should be predictable.

For each navigation system consider:

- current location
- hierarchy
- mobile behavior
- keyboard navigation
- active state
- overflow

Do not hide critical navigation behind unnecessary interactions.

## Responsive Design

Design for:

- mobile
- tablet
- desktop
- large screens

Do not merely shrink desktop UI.

Consider:

- layout changes
- navigation changes
- touch targets
- text wrapping
- image behavior
- table overflow
- modal behavior

Avoid horizontal scrolling unless the content genuinely requires it.

## Accessibility

Follow WCAG principles.

Check:

- keyboard navigation
- focus visibility
- semantic HTML
- heading hierarchy
- labels
- accessible names
- contrast
- touch target sizes
- reduced motion
- screen reader compatibility

Do not remove focus outlines without providing an equivalent visible focus state.

## States

Every meaningful interactive component should consider:

- loading
- empty
- success
- error
- disabled
- hover
- focus
- active

Do not design only the "happy path."

## Motion

Animations should communicate:

- transition
- hierarchy
- feedback
- state changes

Avoid animation for decoration alone.

Respect reduced-motion preferences.

Animations should not delay users unnecessarily.

## Landing Pages

For landing pages, establish:

1. strong value proposition
2. supporting explanation
3. primary CTA
4. credibility
5. product explanation
6. secondary CTA
7. footer

Do not fill space just because a page feels empty.

Whitespace is valid design.

## Visual Review

After implementation, inspect the result as a user.

Ask:

- What do I notice first?
- Is the CTA obvious?
- Is anything visually competing with the main action?
- Are sections too dense?
- Are elements aligned?
- Does the design feel coherent?
- Does mobile still feel intentional?
- Does anything look obviously AI-generated?

Fix visual problems rather than explaining them away.