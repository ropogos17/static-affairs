# Static Affairs

A Next.js App Router application with strict TypeScript and Tailwind CSS.

## Local development

Use Node.js `>=22.13.0 <23` and npm.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000) to view the placeholder page.

## Verification

```sh
npm run lint
npm run typecheck
npm run build
```

Run `npm start` after building to serve the production build locally.

ESLint 9 is end-of-life. The ESLint 10 upgrade is deferred because
`eslint-plugin-react`, used by `eslint-config-next`, currently declares peer
support through ESLint 9. Revisit the upgrade when the Next.js lint
configuration and its plugins support ESLint 10.

## Continuous integration

GitHub Actions runs on pull requests and pushes to `main`. The CI job runs on
Ubuntu and reads the Node.js version range from `package.json`. It caches npm
downloads using `package-lock.json` and runs `npm ci` followed by the
verification commands above.

## Project layout

- `src/app/` contains App Router files and global styles.
- `src/components/` is reserved for shared UI, page sections, and component helpers.
- `content/projects/` and `messages/` are reserved for project entries and translations.
- `public/cv/` and `public/projects/` are reserved for public assets.
