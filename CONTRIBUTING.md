# Contributing to bttb-ai-web

Thanks for your interest in contributing! This document explains how to get set
up and the conventions we follow.

## Getting started

1. Fork and clone the repository.
2. Install dependencies: `yarn install`.
3. Copy `.env.example` to `.env.local` and fill in the values.
4. Start the dev server: `yarn dev`.

## Development workflow

1. Create a branch from `main` for your change:
   `git checkout -b feature/short-description`.
2. Make your changes following the coding standards below.
3. Make sure the project builds, lints, and tests pass:

```bash
yarn lint
yarn test
yarn build
```

4. Commit your work with a clear, descriptive message.
5. Open a pull request against `main` describing **what** changed and **why**.

## Coding standards

This project uses TypeScript, React, Next.js (App Router) and Tailwind CSS.
Key conventions:

- **Components**: functional components with typed props; default to Server
  Components and add `'use client'` only when necessary.
- **Naming**: `PascalCase` for components/types, `camelCase` for variables and
  functions, `kebab-case` for file and directory names.
- **Styling**: Tailwind CSS, mobile-first, with `dark:` variants. Prefer the
  existing UI primitives in `src/components/ui` before building new ones.
- **State**: Zustand for shared state, split into focused per-feature stores.
- **Formatting**: run Prettier (config in `.prettierrc`). Imports are organized
  automatically via `prettier-plugin-organize-imports`.

Please keep pull requests focused and reasonably small so they're easy to review.

## Reporting bugs and requesting features

Use GitHub Issues. For bugs, include steps to reproduce, expected vs. actual
behavior, and your environment. For security issues, **do not** open a public
issue — see [SECURITY.md](SECURITY.md).

## License

By contributing, you agree that your contributions will be licensed under the
[MIT License](LICENSE).
