# Static Affairs

A Next.js App Router application with strict TypeScript and Tailwind CSS.

## Local development

Use Node.js `>=22.13.0 <23` and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) to load the English homepage, or
[localhost:3000/de](http://localhost:3000/de) for German.

## Project showcase

Edit the project records in `content/projects/index.ts`. All four initial
entries are drafts and appear in Selected Work and the localized Work pages
when running `npm run dev`. Set an entry’s `publication` to `"published"`
after approval, then rebuild to include it in production. Project completion
status is tracked independently.

Descriptions and link labels can be supplied in English and German. Add
approved images under `public/projects/` with their dimensions and localized
alt text in the project record.

## Public contact configuration

Set `NEXT_PUBLIC_CONTACT_EMAIL` to the approved public email address and
`NEXT_PUBLIC_BOOKING_URL` to the approved external booking URL in `.env.local`
for local development or in the deployment's build environment. Set only the
email address for an email-only launch. Unset values hide the corresponding
actions. Rebuild the deployment when these values change.

Before enabling booking, verify that the provider requests the visitor’s name,
email address, and a short project description in both languages.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The Chromium smoke suite starts the production build on `127.0.0.1:3100`.
When testing configured contact actions, pass the same public contact
environment variables to the build and smoke test commands.
On Linux, use `npx playwright install --with-deps chromium` to install browser
system dependencies as well.

Run `npm start` after building to serve the production build locally.

ESLint 9 is end-of-life. The ESLint 10 upgrade is deferred because
`eslint-plugin-react`, used by `eslint-config-next`, currently declares peer
support through ESLint 9. Revisit the upgrade when the Next.js lint
configuration and its plugins support ESLint 10.

## Continuous integration

GitHub Actions runs on pull requests and pushes to `main`. The CI job runs on
Ubuntu and reads the Node.js version range from `package.json`. It caches npm
downloads using `package-lock.json`, runs `npm ci` and the lint, typecheck,
and build checks, then installs Chromium with its system dependencies and
runs the smoke suite.

## Project layout

- `src/app/` contains App Router files and global styles.
- `src/components/` is reserved for shared UI, page sections, and component helpers.
- `messages/` contains the English and German translation dictionaries.
- `content/projects/` contains the typed project entries.
- `public/cv/` and `public/projects/` are reserved for public assets.
