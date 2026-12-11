# Deployment security and privacy

## Response headers and CSP

The Next.js server sends `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and a
`Permissions-Policy` that denies camera, screen capture, geolocation,
microphone, payment, and USB access. It suppresses `X-Powered-By`.
Verify the public responses through the chosen host or CDN, including redirects
and errors. If the deployment serves a static export, configure the equivalent
headers in the hosting layer because `next.config.ts` headers require a server.

The catch-all rule in `next.config.ts` enforces `Content-Security-Policy`
when `NODE_ENV=production`, including production builds served as previews
and standalone Docker builds. The policy permits same-origin scripts,
stylesheets, images, fonts, and connections. It blocks other resource loads,
`eval()`, framing, objects, `<base>` URLs, and form submissions.

Only `script-src` and `style-src` allow `'unsafe-inline'`. This supports the
inline Next.js bootstrap and React Server Component payloads used for hydration,
as well as inline styles on error pages and project images. **Injected inline
JavaScript and event handlers can also execute.** This CSP therefore provides
limited XSS protection. Safe handling of untrusted content remains essential.

The hash-based investigation found 83 distinct inline script and style hashes
across ten prerendered HTML files, including error artifacts. A shared hash
list would consume about 4.5 KB before directives and other headers, with more
hashes as projects are published. Next.js records configured headers before
prerendering, and Proxy runs before the final response is selected. Runtime
error recovery can generate fresh inline payloads that static hashes cannot
authorize. A hash-based policy would need a serving layer that pairs immutable
HTML with its matching policy and handles fallback errors. The current policy
preserves static prerendering and the standalone server.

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
