# bttb-ai-web

The web frontend for the bttb.ai / RALLYSITE.ai platform — a multi-brand
Next.js application for conversational AI agents, with text, voice, surveys,
guided "workouts", and an admin console.

This repository contains the **frontend only**. It talks to a separate backend
API (configured via environment variables).

> **Important:** By using this code, you agree to use it for **Christian
> purposes**.

## Tech stack

- [Next.js 15](https://nextjs.org) (App Router) + [React 19](https://react.dev)
- [TypeScript](https://www.typescriptlang.org/) (strict mode)
- [Tailwind CSS 4](https://tailwindcss.com/)
- [Zustand](https://zustand-demo.pmnd.rs/) for state management
- [Headless UI](https://headlessui.com/) + a local Catalyst component library
- [Chart.js](https://www.chartjs.org/) for reporting
- [Jest](https://jestjs.io/) + React Testing Library for tests

## Multi-site / multi-brand

The app can be built and run as one of several "sites", selected with the
`NEXT_PUBLIC_SITE` environment variable:

| Site value | Brand                  |
| ---------- | ---------------------- |
| `rallysite`| RALLYSITE.ai           |
| `bttb`     | bttb.ai                |
| `local`    | Local dev (violet)     |

Each site has its own branding, palette, logos, and API defaults under
[`src/config/sites`](src/config/sites).

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Yarn](https://classic.yarnpkg.com/) 1.x (the repo uses Yarn classic)
- A running instance of the backend API

### Install

```bash
yarn install
```

### Configure environment

Copy the example env file and adjust the values:

```bash
cp .env.example .env.local
```

See [`.env.example`](.env.example) for the full list of variables. At minimum
you'll want to set `NEXT_PUBLIC_SITE` and `NEXT_PUBLIC_API_URL`.

### Run the dev server

```bash
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

| Script        | Description                                  |
| ------------- | -------------------------------------------- |
| `yarn dev`    | Start the dev server (Turbopack)             |
| `yarn build`  | Production build                             |
| `yarn start`  | Run the production build                     |
| `yarn lint`   | Run ESLint                                   |
| `yarn test`   | Run the Jest test suite                      |

## Project structure

```
src/
  app/            Next.js App Router pages (user-pages + admin-pages)
  components/     Composed feature components
  components/ui/  Reusable UI primitives (incl. Catalyst)
  config/         Environment + per-site configuration
  lib/            API clients, utilities, helpers
  stores/         Zustand stores
  data/           Static/seed data
```

See [`project.md`](project.md) for a deeper overview of the app architecture
and page flows, and [`db.sql`](db.sql) for a sketch of the backend data model.

## Docker

A multi-stage [`Dockerfile`](Dockerfile) is included. Build arguments mirror the
`NEXT_PUBLIC_*` environment variables:

```bash
docker build \
  --build-arg NEXT_PUBLIC_SITE=bttb \
  --build-arg NEXT_PUBLIC_ENV=production \
  --build-arg NEXT_PUBLIC_API_URL=https://api.bttb.ai \
  -t bttb-ai-web .

docker run -p 3000:3000 bttb-ai-web
```

## Further development

If you want to build on this app, reach out for technical support and content
guidance:

- [Justin Manes on LinkedIn](https://www.linkedin.com/in/justinmanes/)

## Contributing

Contributions are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) and our
[Code of Conduct](CODE_OF_CONDUCT.md) before opening an issue or pull request.

## Security

To report a security vulnerability, please follow the process in
[SECURITY.md](SECURITY.md) rather than opening a public issue.

## License

Released under the [MIT License](LICENSE).
