# Deployment security and privacy

## Response headers and CSP

The Next.js server sends `X-Content-Type-Options: nosniff`,
`Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, and a
`Permissions-Policy` that denies camera, screen capture, geolocation,
microphone, payment, and USB access. It suppresses `X-Powered-By`.
Verify the public responses through the chosen host or CDN, including redirects
and errors. If the deployment serves a static export, configure the equivalent
headers in the hosting layer because `next.config.ts` headers require a server.

The app currently leaves CSP to deployment. The existing prerendered HTML
contains inline Next.js bootstrap and React Server Component payload scripts.
A `script-src 'self'` policy would block those scripts and can break hydration
and navigation. Request-specific nonces require dynamic rendering. Experimental
Next.js Subresource Integrity can protect bundled scripts, and the inline blocks
still need explicit authorization. [Next.js CSP guide](https://nextjs.org/docs/app/guides/content-security-policy)

For deployment, evaluate build-time hashes for the exact inline scripts emitted
by each production page, including error pages. Deliver the matching policy with
each build and keep it in sync with cached HTML during rollouts. Start with
`Content-Security-Policy-Report-Only` on staging and verify hydration, locale
navigation, mobile navigation, fonts and images before enforcing it. Scope
resource directives to the sources each page needs and include
`frame-ancestors 'none'` to match `X-Frame-Options`. Keep blanket script allowances
such as `'unsafe-inline'` and `'unsafe-eval'` out of the production policy. Review
the privacy and retention of any CSP reports before enabling collection.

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
