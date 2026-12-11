# Static Affairs

Static Affairs is a single Next.js App Router application using TypeScript
and Tailwind CSS. Keep project content and public assets in the repository.

## Product context

Read [docs/PRODUCT.md](docs/PRODUCT.md) before starting product-related work.
Treat proposed scope and open decisions as pending owner approval.

## Design context

Read [docs/DESIGN.md](docs/DESIGN.md) before starting UI, visual design or
interaction work. Treat open design decisions as pending owner approval.

## Architecture context

Read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) before making architectural
changes or dependency decisions.

## Where changes belong

- Put routes and layouts in `src/app/` and route handlers in `src/app/api/`.
- Put reusable UI in `src/components/ui/` and page sections in
  `src/components/sections/`. Keep helpers close to their callers. Use
  `src/components/lib/` for helpers shared across components.
- Keep project entries in `content/projects/`, translation messages in
  `messages/`, and public CV and project assets in `public/cv/` and
  `public/projects/`. Update affected locale files together once locales exist.

## Working in the app

- Use Server Components by default. Add `"use client"` where interactivity
  or browser APIs require it.
- Reuse existing components and dependencies. Keep a pattern local until
  it has multiple callers.
- Use semantic HTML. For UI changes, check keyboard access and layout on
  a narrow viewport.

## Development checks

- Use Node.js `>=22.13.0 <23`. When installation is required, use `npm ci`.
- Start the local app with `npm run dev`.
- The baseline checks are `npm run lint`, `npm run typecheck`, and
  `npm run build`. For user-facing changes, open the affected route and
  exercise the changed behavior.

## Default execution workflow

For routine implementation tasks:

- Implement directly. No separate planning phase.
- Read only files necessary for the requested change.
- Reuse the installed development environment.
- Run lint and typecheck once after implementation.
- Delegate production builds and Playwright execution to hosted CI.
- Add or update relevant tests, but do not execute them locally unless explicitly requested.
- Do not launch browsers, capture screenshots, install browser binaries, start development servers or troubleshoot sandbox restrictions unless explicitly requested.
- If a required command is blocked by the environment, report the blocker instead of repeatedly attempting workarounds.
- Stop after implementation and the required checks.
- Report changes, verification results and limitations in a maximum of five concise bullets.

For complex, security-sensitive or architectural changes, expand verification as necessary.

Explicit task instructions take precedence over this default workflow.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
