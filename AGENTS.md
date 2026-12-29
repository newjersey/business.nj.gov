# Agent Guidance

`AGENTS.md` is the canonical agent guidance file. `CLAUDE.md` is a symlink to
it. `AGENTS.md` is read by Codex; `CLAUDE.md` is read by Claude Code.

## Project Shape

Business.NJ.gov Navigator is a TypeScript monorepo managed with pnpm 12
workspaces. See `.nvmrc` for the required Node version.

| Package                        | Purpose                                                                          |
| ------------------------------ | -------------------------------------------------------------------------------- |
| `packages/shared/`             | Domain types, shared utilities, and cross-package domain logic                   |
| `packages/content/`            | Markdown/YAML/JSON content build system                                          |
| `packages/navigator-backend/`  | Express backend deployed as AWS Lambda functions                                 |
| `packages/infrastructure/`     | AWS CDK infrastructure for the backend and public site                           |
| `packages/email-templates/`    | React Email templates compiled to static HTML/text                               |
| `packages/navigator-frontend/` | Next.js frontend using MUI, SCSS, and Amplify auth                               |
| `packages/content-types/`      | Shared TypeScript content type definitions used by `packages/content/` and `web` |
| `packages/static-site/`        | Static Next.js site (App Router, next-intl i18n, Biome, Vitest, Playwright a11y) |

Build order is `content-types` -> `content` -> `shared` -> `api` / `infrastructure` /
`email-templates` / `web`.

Two TypeScript versions are installed outside `packages/static-site`. `tsc` is
TypeScript 7 (`@typescript/native`). `import "typescript"` is TypeScript 6,
because `ts-node`, dependency-cruiser, and `packages/navigator-backend/scripts/userSchemaCompiler.ts`
need its compiler API. `next build` also type checks with TypeScript 6.

## Working Rules

- Read nearby code first and follow existing patterns before introducing a new
  helper, abstraction, dependency, or convention.
- Keep changes scoped to the request. Do not perform opportunistic refactors,
  formatting churn, dependency upgrades, or metadata edits.
- Prefer clear, direct code over cleverness. If a function or module is hard to
  name, it is probably doing too much.
- Use static ES module syntax. Do not add `require`, `module.exports`, or
  dynamic imports unless the existing code path already requires them.
- Use `async`/`await`; do not add `.then()` chains for ordinary control flow.
  Start independent async work concurrently and await it with `Promise.all` or
  `Promise.allSettled`.
- Do not fire and forget promises. Await them, return them, or explicitly handle
  errors.
- Extract meaningful callback logic into named helpers. Inline lambdas are fine
  for thin adapters only.
- Avoid boolean-trap parameters. Prefer distinct named functions or a typed
  options object.
- Use specific TypeScript types. Do not use `any`; use `unknown` at boundaries
  and narrow it before use.
- Use named interfaces for parameter objects and exported shapes. Prefer
  readonly fields unless mutation is intentional.
- Validate external input at the boundary: users, APIs, environment variables,
  files, and CMS/config content are untrusted until checked.
- Keep side effects explicit and localized. Writes should be safe to retry when
  the domain allows it.
- Inject clients, loggers, and external dependencies. Avoid global singletons in
  business logic.
- Log through the repo's logging utilities, with operation context and without
  secrets, tokens, or personally identifiable information.
- When catching errors, add useful context and rethrow, transform to a typed
  error, or handle the failure explicitly. Do not silently continue.
- Tests should verify observable behavior, not implementation structure. Keep
  pure unit tests close to the code they cover.
- User-facing UI must be accessible: semantic elements, keyboard support,
  visible labels, and no meaning conveyed by color alone.
- Comments should explain non-obvious external constraints or edge cases.
  Prefer better names or extracted functions over comments that narrate code.
- When opening a PR, fill out `.github/pull_request_template.md`. Tick a
  checklist item only if you did it or the diff clearly shows it doesn't apply.
  Leave the rest blank for the author.

## Commands

Run commands from the repo root unless a package file explicitly documents a
package-local command.

```bash
# Environment
pnpm run verify:node
pnpm run services:up
pnpm run services:down

# Development
pnpm run start:dev

# Build and quality
pnpm run build
pnpm run build:clean
pnpm run lint
pnpm run typecheck
pnpm run format:check

# Tests
pnpm run test                  # Root Jest suite
pnpm run test:ci               # Root Jest suite in CI mode
pnpm run test:watch            # Root Jest suite in watch mode
pnpm run test:python           # Python script tests
pnpm --filter @businessnjgov/content run test

# Workspace-specific examples
pnpm --filter @businessnjgov/navigator-backend run test
pnpm --filter @businessnjgov/infrastructure run test
pnpm --filter @businessnjgov/email-templates run build
pnpm --filter @businessnjgov/navigator-frontend run test
pnpm --filter @businessnjgov/shared run test
```

## Repo-Specific Guardrails

- The Decap CMS config at `packages/navigator-frontend/public/mgmt/config.yml` is generated. Edit
  source fragments and run `pnpm run decap:build-config`; do not hand-edit the
  generated config.
- Content source files are compiled by `packages/content/` and consumed through
  `@businessnjgov/content`. Other packages should not import content
  source files directly.
- Shared types affect both `api` and `web`. After changing `packages/shared/`, build it
  and run root typechecking.
- If user data types or migrations change, check the API migration and user
  schema guidance before editing.
- Prefer existing domain logic in `packages/shared/src/domain-logic/`, `packages/navigator-frontend/src/lib/`,
  and `packages/navigator-backend/src/libs/` before creating new utilities.

## Done Criteria

- The change is minimal, typed, and follows nearby patterns.
- Relevant unit or package tests were run, or you can state why they were not.
- `pnpm run typecheck` or a narrower typecheck was run for TypeScript behavior
  changes.
- Generated files are updated only through their generator.
- No unrelated user or branch changes were reverted.
