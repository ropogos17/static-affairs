# Geist font assets

These are the original upright variable WOFF2 files from Vercel’s official
[`geist@1.9.2` npm tarball](https://registry.npmjs.org/geist/-/geist-1.9.2.tgz),
corresponding to [`vercel/geist-font` v1.9.2](https://github.com/vercel/geist-font/releases/tag/v1.9.2).
The tarball SHA-512 was verified against
[`dist.integrity` in the npm registry metadata](https://registry.npmjs.org/geist/1.9.2).

| Asset | Path in tarball | OpenType version | SHA-256 |
| --- | --- | --- | --- |
| Geist Sans | `package/dist/fonts/geist-sans/Geist-Variable.woff2` | 1.900 | `3626eba547294501c8a4d662c7d9ea3b49734409a4c5a1ccf12fa86429b1687e` |
| Geist Mono | `package/dist/fonts/geist-mono/GeistMono-Variable.woff2` | 1.900 | `5d93ee62680bbec1abc5405c2658311f9396f6f9a821ef8551ec463887e600d4` |

Both fonts cover weights 100–900. [OFL.txt](OFL.txt) is the upstream
`package/LICENSE.txt` and contains the copyright notice and SIL Open Font
License 1.1 terms. Next.js serves the fonts from the application origin and
preloads Geist Sans. Geist Mono loads when used.
