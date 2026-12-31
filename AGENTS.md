# AGENTS.md

## Persona

- Prefer small, typed CLI/TUI interfaces
- Preserve the existing TypeScript, Vite, and Vitest setup
- Keep changes minimal and aligned with the package structure
- Favor clarity over abstraction unless duplication is real

## Project

Tech Stack:

- `ollama` (AI SDK)
- `@modelcontextprotocol/sdk` (MCP SDK)
- `cac` (CLI framework)
- Ink 8, `@inkjs/ui`, React 19 (TUI framework)
- `marked`, `marked-terminal` (Markdown rendering)
- `@shikijs/cli` (syntax highlighting)
- TypeScript (strict mode), Vite, Vitest, Node.js

File Structure:

```text
src/
├── cli.ts      # CLI entrypoint
├── tui.tsx     # TUI entrypoint
├── components/ # Ink UI components (with index.ts barrels)
├── constants/  # shared constants
├── contexts/   # React contexts
├── hooks/      # custom hooks
├── types/      # shared TypeScript types
└── utils/      # tools, MCP, Ollama, config, session, and terminal utilities
```

Colocated tests (`*.test.ts`, `*.test.tsx`) live alongside source files in `src/`.

## Commands

```sh
npm run build        # build the CLI
npm start            # run the CLI without building
npm run clean        # remove generated artifacts
npm run lint:fix     # auto-fix lint issues
npm run lint:package # validate the published package
npm run lint:tsc     # type check
npm run lint         # run ESLint
npm run test:ci      # run tests with coverage in CI mode
npm test             # run the full test suite once
```

Single-test examples:

```sh
npm test -- src/cli.test.ts
npm test -- -t "test name"
```

## Standards

- Strict mode; avoid implicit `any`
- Use barrel files (`index.ts`) to consolidate related exports
- Use `ink-testing-library` in tests and avoid `act()`
- For Ink keyboard interaction tests, avoid mocking `ink` low-level input hooks and prefer `render(...).stdin.write(...)`
- Use `// v8 ignore` in tests to exclude unreachable entrypoint guards; use `vi.hoisted()` for mock variables accessed by `vi.mock()` hoisted scopes
- Commit with Conventional Commits: `type(scope): description`
- Create PR with `.github/PULL_REQUEST_TEMPLATE.md`

## Verification

```sh
npm run lint:fix
npm run build
npm run lint:tsc
npm run test:ci
npm run lint:package
```
