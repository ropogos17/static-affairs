import { expect, test } from "@playwright/test";
import { getPublishedProjects, getVisibleProjects } from "../content/projects";
import de from "../messages/de.json";
import en from "../messages/en.json";
import { getIndexingOrigin } from "../src/config/public";

const origin = getIndexingOrigin({ ...process.env, NODE_ENV: "production" });
const published = getPublishedProjects();
const visible = getVisibleProjects();
const locales = ["en", "de"] as const;
const messages = { en, de };
const openGraphLocales = { en: "en_US", de: "de_DE" };

test.use({ javaScriptEnabled: false });

test("indexing requires an explicit production opt-in and a valid origin", () => {
  const enabled = {
    NODE_ENV: "production",
    SITE_INDEXING_ENABLED: "true",
    SITE_ORIGIN: "https://static-affairs.example/",
  } as const;

  expect(getIndexingOrigin(enabled)).toBe("https://static-affairs.example");
  expect(getIndexingOrigin({ ...enabled, VERCEL_ENV: "production" })).toBe("https://static-affairs.example");
  for (const overrides of [
    { NODE_ENV: "development" },
    { VERCEL_ENV: "preview" },
    { SITE_INDEXING_ENABLED: undefined },
    { SITE_INDEXING_ENABLED: "1" },
    { SITE_ORIGIN: undefined },
    { SITE_ORIGIN: "static-affairs.example" },
    { SITE_ORIGIN: "http://static-affairs.example" },
    { SITE_ORIGIN: "ftp://static-affairs.example" },
    { SITE_ORIGIN: "https://static-affairs.example/work" },
    { SITE_ORIGIN: "https://static-affairs.example?preview=true" },
    { SITE_ORIGIN: "https://static-affairs.example/#preview" },
    { SITE_ORIGIN: "https://static-affairs.example/a/.." },
    { SITE_ORIGIN: "https://user:pass@static-affairs.example" },
    { SITE_ORIGIN: "https://localhost:3100" },
    { SITE_ORIGIN: "https://127.0.0.1:3100" },
  ] as const) {
    expect(getIndexingOrigin({ ...enabled, ...overrides })).toBeUndefined();
  }
});

for (const locale of locales) {
  const { homeDescription, work } = messages[locale];
  const routes = [{
    path: "", title: `Static Affairs | ${homeDescription}`, description: homeDescription, indexable: true,
  }];
  if (visible.length > 0) {
    routes.push({
      path: "/work",
      title: `${work.title} | Static Affairs`,
      description: work.description,
      indexable: published.length > 0,
    });
    for (const project of visible) {
      routes.push({
        path: `/work/${project.slug}`,
        title: `${project.title} | ${work.title} | Static Affairs`,
        description: project.description?.[locale] ?? `${project.category[locale]} · ${work.status[project.status]}`,
        indexable: project.publication === "published",
      });
    }
  }

  for (const { path, title, description, indexable } of routes) {
    test(`/${locale}${path} serves localized metadata and follows the deployment indexing policy`, async ({ page }) => {
      await page.goto(`/${locale}${path}?source=seo-test`);
      const head = page.locator("head");
      await expect(page).toHaveTitle(title);
      await expect(head.locator('meta[name="description"]')).toHaveAttribute("content", description);
      await expect(head.locator('meta[property="og:title"]')).toHaveAttribute("content", title);
      await expect(head.locator('meta[property="og:description"]')).toHaveAttribute("content", description);
      await expect(head.locator('meta[property="og:locale"]')).toHaveAttribute("content", openGraphLocales[locale]);
      await expect(head.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary");
      await expect(head.locator('meta[name="twitter:title"]')).toHaveAttribute("content", title);
      await expect(head.locator('meta[name="twitter:description"]')).toHaveAttribute("content", description);

      const canonical = head.locator('link[rel="canonical"]');
      const alternates = head.locator('link[rel="alternate"][hreflang]');
      const ogUrl = head.locator('meta[property="og:url"]');
      const robots = head.locator('meta[name="robots"]');
      if (origin && indexable) {
        await expect(robots).toHaveAttribute("content", /^index\b/);
        await expect(canonical).toHaveAttribute("href", `${origin}/${locale}${path}`);
        await expect(ogUrl).toHaveAttribute("content", `${origin}/${locale}${path}`);
        await expect(alternates).toHaveCount(locales.length);
        for (const language of locales) {
          await expect(head.locator(`link[rel="alternate"][hreflang="${language}"]`))
            .toHaveAttribute("href", `${origin}/${language}${path}`);
        }
      } else {
        await expect(robots).toHaveAttribute("content", /^noindex\b/);
        await expect(canonical).toHaveCount(0);
        await expect(alternates).toHaveCount(0);
        await expect(ogUrl).toHaveCount(0);
      }
    });
  }
}

test("sitemap and robots expose only the configured published URLs", async ({ request }) => {
  const [sitemap, robots] = await Promise.all([request.get("/sitemap.xml"), request.get("/robots.txt")]);
  expect(sitemap.ok()).toBe(true);
  expect(robots.ok()).toBe(true);
  const xml = await sitemap.text();
  const rules = await robots.text();
  expect(xml).toContain("<urlset");
  expect(rules).toMatch(/^Allow: \/$/m);
  expect(rules).not.toMatch(/^Disallow:/m);

  const entries = Array.from(xml.matchAll(/<url>([\s\S]*?)<\/url>/g), (match) => match[1]);
  const paths = published.length > 0 ? ["", "/work", ...published.map(({ slug }) => `/work/${slug}`)] : [""];
  const expectedUrls = origin ? paths.flatMap((path) => locales.map((locale) => `${origin}/${locale}${path}`)) : [];
  expect(entries.map((entry) => entry.match(/<loc>(.*?)<\/loc>/)?.[1]).sort()).toEqual(expectedUrls.sort());

  if (origin) {
    expect(rules).toContain(`Sitemap: ${origin}/sitemap.xml`);
    for (const path of paths) {
      for (const locale of locales) {
        const entry = entries.find((item) => item.includes(`<loc>${origin}/${locale}${path}</loc>`));
        for (const language of locales) {
          expect(entry).toContain(`hreflang="${language}" href="${origin}/${language}${path}"`);
        }
      }
    }
  } else {
    expect(rules).not.toContain("Sitemap:");
  }
});
