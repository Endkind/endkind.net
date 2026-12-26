# endkind.net

The website is built with Vue 3, TypeScript, and Vite. The production build currently displays a temporary rebuild notice; the development route is still a placeholder.

## Deployment

- Production: <https://www.endkind.net> — built after every release.
- Main branch: <https://www.endkind.endkind.dev> — built after every push to `main`.

Deployment automation is managed outside this repository; no deployment workflow is configured here.

## Third-Party Licenses

Third-party dependency and bundled-asset licenses are collected in `licenses/`, with one lowercase `snake_case` directory per project or asset. Each directory must contain a `manifest.ts` with project metadata and a `license.txt` with the original license text. Supplemental license notices, disclaimers, and asset-use terms go in an optional `additional/` subdirectory. License directories and their files are discovered automatically from this structure. These repository records are not currently copied into `dist/` or exposed by the production site.

## Requirements

- Node.js 26, [pnpm](https://pnpm.io/) 12, and Python 3.

## Repository Setup

After cloning the repository, run the setup script for your platform. It creates a Python virtual environment, installs and configures the pre-commit Git hooks, and installs JavaScript dependencies if needed. This setup is required to configure the repository correctly.

```sh
./setup.sh          # Linux/macOS
./setup.ps1         # PowerShell
setup.cmd           # Windows Command Prompt
```

## Development

```sh
pnpm dev
```

Vite prints the local development URL after startup.

## Search

Local search reads page routes from `router.getRoutes()`. Add section metadata only when the page actually renders an element with that `id`; the `installation` entry below is an example, not a section currently registered by the site:

```ts
import type { RouteRecordRaw } from 'vue-router'
import Page from '@/pages/docker/Folia.vue'

const route: RouteRecordRaw = {
  path: 'folia',
  name: 'Docker - Folia',
  component: Page,
  meta: {
    icon: { simpleIcon: 'docker', color: 'brand' },
    favicon: '/favicon/docker/folia.svg',
    tags: ['minecraft', 'server', 'docker'],
    sections: [
      {
        id: 'installation',
        titleKey: 'docker.folia.installation.title',
      },
    ],
  },
}

export default route
```

The public popular-pages endpoint is `GET /api/search/popular` on the current host, without a language prefix. It must return a JSON array of route names sorted from most to least popular, for example:

```json
["Docker - Folia", "Docker", "Docker - Waterfall"]
```

The client uses local route names, titles, icons, and destinations; unknown route names are ignored. Personal visit counts remain in the browser and are never sent to this endpoint.

## Available Commands

- `pnpm build` — type-check and create a production build in `dist/`.
- `pnpm type-check` — check Vue and TypeScript types.
- `pnpm test:unit` — run the unit tests with Vitest. Use `pnpm exec vitest run` for a one-time run.
- `pnpm lint` — run Oxlint and ESLint with automatic fixes.
- `pnpm format` — format files under `src/`; use `pnpm format:check` to check formatting.

Pull requests are checked for formatting, lint, unit tests, build, and pre-commit hooks by the PR CI workflow.
