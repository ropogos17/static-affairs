import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { projects } from "../content/projects";
import { shouldShowDraftProjects } from "../src/config/public";

const published = projects.filter(({ publication }) => publication === "published");
const drafts = projects.filter(({ publication }) => publication === "draft");
const showDrafts = process.env.SITE_SHOW_DRAFT_PROJECTS === "true" && process.env.SITE_INDEXING_ENABLED !== "true";
const visible = showDrafts ? projects : published;

test("draft project builds require an explicit opt-in and indexing takes precedence", () => {
  const production = { NODE_ENV: "production" } as const;
  const optedIn = { ...production, SITE_SHOW_DRAFT_PROJECTS: "true" } as const;

  expect(shouldShowDraftProjects(production)).toBe(false);
  expect(shouldShowDraftProjects({ ...production, SITE_SHOW_DRAFT_PROJECTS: "false" })).toBe(false);
  expect(shouldShowDraftProjects({ ...production, SITE_SHOW_DRAFT_PROJECTS: "1" })).toBe(false);
  expect(shouldShowDraftProjects(optedIn)).toBe(true);
  expect(shouldShowDraftProjects({ ...optedIn, SITE_INDEXING_ENABLED: "false" })).toBe(true);
  expect(shouldShowDraftProjects({ ...optedIn, SITE_INDEXING_ENABLED: "true" })).toBe(false);
  expect(shouldShowDraftProjects({
    ...optedIn, SITE_INDEXING_ENABLED: "true", SITE_ORIGIN: "invalid", VERCEL_ENV: "preview",
  })).toBe(false);
  expect(shouldShowDraftProjects({ NODE_ENV: "development" })).toBe(true);
  expect(shouldShowDraftProjects({ NODE_ENV: "development", SITE_INDEXING_ENABLED: "true" })).toBe(false);
});

test("project completion status is independent of visibility", () => {
  expect(projects.find(({ slug }) => slug === "event-master")?.status).toBe("completed");
  expect(projects.find(({ slug }) => slug === "project-expiry")?.status).toBe("inDevelopment");
  expect(projects.find(({ slug }) => slug === "personal-automation")?.status).toBe("inDevelopment");
  expect(projects.find(({ slug }) => slug === "static-affairs")?.status).toBe("inDevelopment");
});

test("the build prerenders only visible case studies in both locales", () => {
  const manifest = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8"));
  const detailRoutes = Object.keys(manifest.routes).filter((path) => /^\/(en|de)\/work\/[^/]+$/.test(path));
  const expectedRoutes = ["en", "de"].flatMap((locale) => visible.map(({ slug }) => `/${locale}/work/${slug}`));
  expect(detailRoutes.sort()).toEqual(expectedRoutes.sort());
});

for (const [locale, alternate, workTitle, backLabel] of [
  ["en", "de", "Work", "Back to Work"],
  ["de", "en", "Projekte", "Zurück zu den Projekten"],
] as const) {
  test(`/${locale} lists projects and links according to the build visibility policy`, async ({ page }) => {
    const workPath = `/${locale}/work`;
    await page.goto(`/${locale}`);

    const selected = page.locator("#work");
    const workNav = page.locator(`header a[href="${workPath}"], footer a[href="${workPath}"]`);
    await expect(selected).toHaveCount(visible.length > 0 ? 1 : 0);
    await expect(workNav).toHaveCount(visible.length > 0 ? 3 : 0);

    if (visible.length > 0) {
      const selectedGrid = selected.getByRole("list");
      await expect(selectedGrid.getByRole("heading", { level: 3 }))
        .toHaveText(visible.slice(0, 3).map(({ title }) => title));
      await expect(selected.locator(`a[href="${workPath}"]`)).toBeVisible();
      for (const [width, columns] of [[1440, /^\S+ \S+ \S+$/], [768, /^\S+ \S+$/], [320, /^\S+$/]] as const) {
        await page.setViewportSize({ width, height: 900 });
        await expect(selectedGrid).toHaveCSS("grid-template-columns", columns);
      }
    }

    const overview = await page.goto(workPath);
    if (visible.length === 0) {
      expect(overview?.status()).toBe(404);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /\bnoindex\b/);
      return;
    }

    expect(overview?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: workTitle, level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(`${workTitle} | Static Affairs`);
    const grid = page.getByRole("main").getByRole("list");
    await expect(grid.getByRole("heading", { level: 2 })).toHaveText(visible.map(({ title }) => title));
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(grid).toHaveCSS("grid-template-columns", /^\S+ \S+$/);
    await page.setViewportSize({ width: 320, height: 720 });
    await expect(grid).toHaveCSS("grid-template-columns", /^\S+$/);

    const project = visible[0];
    const caseStudyLink = grid.locator(`a[href="${workPath}/${project.slug}"]`);
    await caseStudyLink.focus();
    await expect(caseStudyLink).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${workPath}/${project.slug}`);
    await expect(page.getByRole("heading", { level: 1, name: project.title })).toBeVisible();

    await page.locator(`header a[hreflang="${alternate}"]`).click();
    await expect(page).toHaveURL(`/${alternate}/work/${project.slug}`);
    await expect(page.locator("html")).toHaveAttribute("lang", alternate);
    await page.locator(`header a[hreflang="${locale}"]`).click();
    await page.getByRole("link", { name: backLabel }).click();
    await expect(page).toHaveURL(workPath);
  });

  test(`/${locale}/work follows the draft policy and rejects unknown slugs`, async ({ request }) => {
    for (const { slug } of drafts) {
      const response = await request.get(`/${locale}/work/${slug}`);
      expect(response.status()).toBe(showDrafts ? 200 : 404);
    }
    const unknown = await request.get(`/${locale}/work/unknown-project`);
    expect(unknown.status()).toBe(404);
  });
}

test("work routes reject unsupported locales", async ({ request }) => {
  for (const path of ["/fr/work", "/fr/work/event-master"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});
