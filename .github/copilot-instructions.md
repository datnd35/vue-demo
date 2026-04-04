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

---

## Copilot code review — focus areas

When performing a code review on this repository, focus on the following areas specific to the Vue 2 + Tabulator stack.

### Vue 2 / Options API risks

- Flag any use of Composition API (`setup()`, `ref`, `reactive`, `computed` from `@vue/composition-api`) that is inconsistent with the Options API convention used across the project.
- Warn if `data()` returns non-plain objects (e.g., class instances, Promises) that Vue 2 cannot make reactive correctly.
- Catch direct mutations of props — always use `$emit` or Vuex instead.
- Flag missing `key` attributes on `v-for` loops.
- Catch `v-if` and `v-for` on the same element (use a wrapper element or `<template>` instead).
- Warn if lifecycle hooks (`mounted`, `created`, `beforeDestroy`) contain inline async code without proper error handling.
- Ensure `beforeDestroy` cleans up: event listeners, `setInterval`/`setTimeout`, Tabulator instances, Axios cancel tokens.

### Vuex 3 risks

- Flag any direct `state` mutation outside a `mutation` handler.
- Warn if async logic is placed directly inside a `mutation` (must be in `action`).
- Catch unnamespaced modules that risk naming collisions.
- Flag components that access `this.$store.state` directly — use `mapState` or `mapGetters` instead.
- Warn if `mapActions` or `mapMutations` are called with string names that don't match any defined mutation/action.

### Tabulator Tables 6 risks

- Warn if a Tabulator instance is created without being destroyed in `beforeDestroy` — this causes memory leaks.
- Flag missing `destroyed()` or `beforeDestroy()` cleanup when a component initializes Tabulator.
- Catch cases where Tabulator column definitions use `formatter: "html"` with unsanitized user data (XSS risk).
- Warn if large datasets are passed to Tabulator without pagination or virtual rendering enabled.
- Flag cases where `setData()` or `replaceData()` is called inside a `watch` without a debounce — can cause excessive re-renders.
- Warn if Tabulator cell editor callbacks mutate Vuex state directly (should dispatch an action).

### TypeScript / JavaScript migration risks

- Flag usage of `any` type that is not commented with a justification.
- Warn if a `.js` file in `src/` is edited without gradually migrating to `.ts` when the change scope is large enough.
- Flag missing return types on public methods and Vuex getters.
- Catch non-null assertions (`!`) used to silence TypeScript without a guard.

### Axios / API handling risks

- Flag Axios calls without `.catch()` or `try/catch` — every request must handle errors.
- Warn if API response data is used directly without null/undefined validation.
- Catch hardcoded API URLs or secrets in source files — use environment variables (`import.meta.env.VITE_*`).
- Flag missing loading state management (no `isLoading` flag set before/after async calls).
- Warn if Axios requests are not cancelled on component destroy — use `AbortController` or `CancelToken`.

### Performance risks

- Flag `deep: true` watchers without justification — prefer specific property watches.
- Warn if `computed` properties contain side effects or async operations.
- Catch large static arrays or objects that should use `Object.freeze()` to prevent Vue 2 making them reactive.
- Flag `v-html` usage with any dynamic or external data source.
- Warn if expensive operations (filtering, sorting, mapping large arrays) are placed directly in the `<template>` — move to `computed`.

### Security risks

- Flag any `v-html` binding with user-supplied or API-supplied data.
- Catch `localStorage`/`sessionStorage` usage storing sensitive data (tokens, PII).
- Flag `eval()`, `new Function()`, or dynamic `import()` with user-controlled strings.
- Warn if `console.log` statements are left in production code that may leak sensitive data.

### Day.js risks

- Flag date formatting that doesn't account for timezone (use `.utc()` or `.local()` explicitly when timezone matters).
- Warn if Day.js plugins are used but not imported/registered (e.g., `customParseFormat`, `utc`, `timezone`).
- Catch hardcoded date format strings that differ from the project standard.

### General code quality

- Flag functions longer than ~40 lines — suggest splitting.
- Warn if a component's `data()` has more than ~10 properties — suggest extracting sub-components or Vuex state.
- Catch commented-out code blocks left in the diff.
- Flag `TODO`/`FIXME` comments added in the diff without a linked issue or ticket reference.
- Warn if new constants are defined inline instead of added to `src/constants/index.js`.
