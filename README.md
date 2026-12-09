# endkind.net

The website is built with Vue 3, TypeScript, and Vite. The production build currently displays a temporary rebuild notice; the development route is still a placeholder.

## Deployment

- Production: <https://www.endkind.net> — built after every release.
- Main branch: <https://www.endkind.endkind.dev> — built after every push to `main`.

Deployment automation is managed outside this repository; no deployment workflow is configured here.

## Third-Party Licenses

Third-party dependency and bundled-asset licenses are collected in `licenses/`, with one lowercase `snake_case` directory per project or asset. Each directory contains the original `license.txt` and a `manifest.json` with project metadata; the fixed filename makes licenses discoverable for a future generated license page. These repository records are not currently copied into `dist/` or exposed by the production site.

## Requirements

- Node.js `^22.18.0` or `>=24.12.0`, [pnpm](https://pnpm.io/), and Python 3.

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

## Available Commands

- `pnpm build` — type-check and create a production build in `dist/`.
- `pnpm type-check` — check Vue and TypeScript types.
- `pnpm test:unit` — run the unit tests with Vitest. Use `pnpm exec vitest run` for a one-time run.
- `pnpm lint` — run Oxlint and ESLint with automatic fixes.
- `pnpm format` — format files under `src/`; use `pnpm format:check` to check formatting.

Pull requests are checked for formatting, lint, unit tests, build, and pre-commit hooks by the PR CI workflow.
