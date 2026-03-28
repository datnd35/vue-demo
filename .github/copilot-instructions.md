# Project Code Review & Copilot Instructions

## Project context

- **Framework**: Vue 2.7 (Options API) with Vuex 3
- **Language**: TypeScript / JavaScript (mixed, migrating toward TS)
- **Build tool**: Vite 5
- **UI library**: Tabulator Tables 6
- **HTTP client**: Axios
- **Date handling**: Day.js

## General coding standards

- Prefer clear, maintainable TypeScript over clever or terse code.
- Use explicit types; avoid `any` unless absolutely necessary and document why.
- Prefer `const` over `let`; never use `var`.
- Use descriptive names for variables, methods, props, and events.
- Keep functions short and focused — one function, one responsibility.

## Vue-specific rules

- Use Vue 2 Options API consistently (data, computed, methods, watch, lifecycle hooks).
- Keep components small and focused; extract shared logic into mixins or composables.
- Props must have explicit types and validators where useful.
- Emit events with clear, kebab-case names; document the payload.
- Avoid business logic inside templates — move it to computed or methods.
- Never mutate props directly; use events or Vuex actions.
- Keep `<template>` readable: avoid deeply nested ternaries or complex inline expressions.

## Vuex rules

- Always use actions for async operations; mutations must be synchronous.
- Use typed getters; avoid accessing `state` directly from components.
- Namespace Vuex modules to prevent naming collisions.
- Keep store modules focused and small.

## Error handling & edge cases

- Always handle Axios errors with `.catch()` or try/catch; show user-friendly messages.
- Validate null/undefined cases — especially API responses and optional props.
- Handle loading states, empty states, and error states in every data-fetching component.
- Never silently swallow errors.

## Security

- Never expose secrets, tokens, or API keys in client-side code.
- Sanitize any user input before rendering (avoid `v-html` with untrusted data).
- Validate and sanitize data from external APIs before use.

## Performance

- Avoid unnecessary watchers and deep watchers.
- Use `v-once` or `Object.freeze()` for truly static data.
- Lazy-load routes and heavy components when possible.
- Debounce expensive operations triggered by user input.
- Clean up event listeners, intervals, and subscriptions in `beforeDestroy`.

## Test guidelines

- Test public behavior, not implementation details.
- Use Arrange / Act / Assert structure.
- Cover happy path, error path, and important edge cases.
- Prefer meaningful test names that describe expected behavior.
- Do not over-mock; test realistic scenarios.
- Flag flaky patterns: arbitrary timeouts, order-dependent tests, shared mutable state.

## Code review priorities (ordered)

1. **Correctness** — Does it work? Are there bugs or logic errors?
2. **Security** — Is user input validated? Are secrets safe?
3. **Maintainability** — Is it readable and easy to change?
4. **Performance** — Are there obvious bottlenecks?
5. **Testability** — Can this code be tested? Are tests adequate?
6. **Conventions** — Does it follow project patterns?
