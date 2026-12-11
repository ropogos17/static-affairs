# Deployment security and privacy

## Response headers and CSP

The Next.js server sends `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and a
`Permissions-Policy` that denies camera, screen capture, geolocation,
microphone, payment, and USB access. It suppresses `X-Powered-By`.
Verify the public responses through the chosen host or CDN, including redirects
and errors. If the deployment serves a static export, configure the equivalent
headers in the hosting layer because `next.config.ts` headers require a server.

Phase one of CSP uses `Content-Security-Policy-Report-Only` on the same
catch-all route in `next.config.ts` when `NODE_ENV=production`. This includes
production builds served as previews and standalone Docker builds. The policy
defaults to denying resources and permits same-origin scripts, stylesheets,
images, fonts, and connections. It disallows inline scripts, `eval`, inline
styles, frames, objects, base URLs, and form submissions. The existing
`X-Frame-Options: DENY` continues to block framing.

Expect violations from inline Next.js bootstrap and React Server Component
payload scripts in prerendered HTML, plus inline styles in the default 404
page. Project images can also generate inline styles when published. The
report-only policy lets these resources run or render, preserving hydration
and navigation. Inspect violations locally in browser developer tools on a
production build. The policy has no reporting endpoint for centralized
collection. [CSP violation reporting](https://www.w3.org/TR/CSP/#report-violation)

Before enabling enforcement, verify hydration, locale navigation, mobile
navigation, fonts, images, and error pages with the candidate policy. Evaluate
build-time hashes for the exact inline scripts emitted by each page and keep
any build-specific policy in sync with cached HTML during rollouts. Review the
privacy and retention of any CSP reports before enabling collection.

## HTTPS and HSTS

Configure the production host to redirect HTTP to HTTPS and serve valid,
renewable TLS certificates. Set `Strict-Transport-Security` at the TLS-terminating
host or CDN once HTTPS is verified. Start with a short `max-age` and increase it
after validating redirects and public HTTPS responses. Add `includeSubDomains`
only once every affected subdomain reliably supports HTTPS. Treat preload as a
separate domain-owner decision. [RFC 6797](https://www.rfc-editor.org/rfc/rfc6797)

## Privacy checks

- The source review found no app-set cookies, analytics, tracking scripts,
  embeds, or automatic third-party requests. Fonts are self-hosted. Booking and
  project destinations are standard links, and email opens the visitor's mail
  client. CI checks cookies and network requests during localized homepage loads.
- Treat configured public addresses and URLs as published content. Use approved
  destinations and keep tokens, private booking links, personal identifiers, and
  tracking parameters out of URLs. Validation checks syntax. Verify each
  destination and its redirects before publication.
- Review settings for hosting, CDN, previews, and booking before launch.
  Check deployed responses and network traffic for added cookies, scripts, or
  requests. Keep optional host analytics and tracking disabled. Use host access
  controls for private previews and keep `noindex` on public previews.
- CI disables Next.js CLI telemetry with `NEXT_TELEMETRY_DISABLED=1`. Apply the
  same setting to hosted build jobs.
- Confirm what hosting and booking providers collect, who can access that data,
  and how long they keep it. Review provider terms and update both localized
  privacy notices with the actual setup before launch.

## Dependency review

On 2026-12-11, `npm audit --omit=dev` could not resolve the npm registry.
The manual review of selected upstream advisories found that the locked Next.js
16.5.1, React and React DOM 19.3.1, Sharp 0.35.6, PostCSS 8.5.23, and Nano ID
3.3.20 versions are outside the affected ranges checked. Complete the registry
audit against the lockfile in a network-enabled environment before deployment
and review findings for the target runtime, including platform-specific packages.
[Next.js November security release](https://nextjs.org/blog/november-2026-security-release)
[React RSC advisory](https://github.com/react/react/security/advisories/GHSA-xqc2-xf4c-x3h3)
[Sharp advisory](https://github.com/lovell/sharp/security/advisories/GHSA-wq5f-xc86-pv6w)
[PostCSS advisory](https://github.com/postcss/postcss/security/advisories/GHSA-fxqj-rqcc-2cmp)
[Nano ID advisory](https://github.com/ai/nanoid/security/advisories/GHSA-xwg4-73v4-xw9w)
