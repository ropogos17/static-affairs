# Static Affairs

A Next.js App Router application with strict TypeScript and Tailwind CSS.

## Local development

Use Node.js 22 LTS and npm.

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

## Project layout

- `src/app/` contains App Router files and global styles.
- `src/components/` is reserved for shared UI, page sections, and component helpers.
- `content/projects/` and `messages/` are reserved for project entries and translations.
- `public/cv/` and `public/projects/` are reserved for public assets.
