# Static Affairs — Architecture

This document records the approved MVP technical decisions. See
[PRODUCT.md](PRODUCT.md) for product scope, [DESIGN.md](DESIGN.md) for UI and
browser acceptance criteria, and [AGENTS.md](../AGENTS.md) for repository conventions.

## Application and rendering

- Keep the existing single Next.js App Router application with strict
  TypeScript, Tailwind CSS and npm. Prefer Server Components and prerender
  public content where feasible. Limit Client Components to interactions
  that need browser state, such as the mobile navigation disclosure.
- Keep routes and layouts in `src/app/` and follow the existing component
  organization. Keep helpers and components close to their first use.
  Extract shared abstractions when actual callers benefit from them.
- Keep the MVP independent of a database, CMS and custom contact or booking
  backend. Prerendering keeps delivery simple. Decide whether to use a full
  static export once hosting and its redirect and preview controls are known.

## Routes and localization

| Route | Purpose |
| --- | --- |
| `/` | Redirect to `/en` |
| `/[locale]` | Localized homepage for `en` and `de` |
| `/[locale]/work` | Future project overview, once approved work exists |
| `/[locale]/work/[slug]` | Future individual case study |

- Use the URL segment as the locale source. Accept supported locales
  explicitly and return a 404 for unsupported locale segments. Keep the
  supported locale list small so Hungarian can be added later.
- Share layouts across locales and keep interface messages in `messages/`.
  Start with typed, repository-local messages and add an internationalization
  dependency only when actual translation needs warrant it.
- Render the document language, navigation and metadata for the requested
  locale. Preserve the current page when a translation exists. For an
  untranslated case study, keep the requested locale's navigation, show a
  localized notice, and mark the original article with its own `lang`.
- Keep project content under `content/projects/` and approved media under
  `public/projects/`. Use the same visible project set for Work links, sections,
  route generation, and detail lookup. Hide Work links and sections when no
  projects are visible.

## Contact, configuration and indexing

- An approved and available external booking link is the preferred primary CTA
  for the free 30-minute consultation. Always offer direct email as an alternative.
  An email-only launch is acceptable if booking is delayed. Use the localized
  intake prompts defined in the product and design requirements.
- Use one small, typed configuration for the approved production origin,
  public contact details and optional booking URL. Keep secrets out of public
  configuration. Leave unapproved values unset and never fabricate production
  defaults. Confirm the origin and public contact details before release.
- Serve production canonicals and sitemap entries only for published,
  indexable routes. Build their absolute URLs from the approved production
  origin. Keep request hosts and preview URLs out of this URL generation.
  Emit language alternates for available localized equivalents.
- Prevent preview indexing. Serve a `noindex` directive on public previews and
  keep it readable by crawlers. Skip the production sitemap and canonical
  generation in previews and when the approved origin is unavailable.
  Verify the indexing policy on preview and production deployments.
- Prerender drafts in production mode only when the build opts in via
  `SITE_SHOW_DRAFT_PROJECTS=true` and `SITE_INDEXING_ENABLED` is unset or
  disabled. Keep draft detail pages non-indexable and exclude them from the
  sitemap. Caddy enforces access protection on the preview host.

## Verification

- Keep the existing [CI workflow](../.github/workflows/ci.yml) and its locked
  install, lint, type-check and production build checks.
- Add Playwright with the first functional localized pages. In the same change,
  run a minimal Chromium smoke suite in CI against the production build served
  by `npm start`. Start with the root redirect, localized navigation and language
  switching, the mobile menu and available contact actions. Extend coverage as
  booking and project routes become available.
- Keep the smoke suite independent of external booking availability. Check the
  outbound target in CI and verify the provider flow separately before release.
  Keep manual accessibility and responsive checks from the design spec.

## Open decisions

Hosting and deployment details, production origin, public contact details,
booking provider and availability remain subject to owner approval. Choose a
project content format when there is approved material to evaluate.

## References

- [Next.js internationalization](https://nextjs.org/docs/app/guides/internationalization)
- [Next.js metadata](https://nextjs.org/docs/app/api-reference/functions/generate-metadata) and [sitemaps](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/sitemap)
- [Google Search guidance on noindex](https://developers.google.com/search/docs/crawling-indexing/block-indexing)
- [Playwright in CI](https://playwright.dev/docs/ci)
