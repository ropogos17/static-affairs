import { expect, test } from "@playwright/test";
import { getVisibleProjects, projects } from "../content/projects";

const published = projects.filter(({ publication }) => publication === "published");
const drafts = projects.filter(({ publication }) => publication === "draft");

test("local development includes drafts and production includes only approved work", () => {
  expect(getVisibleProjects("development")).toEqual(projects);
  expect(getVisibleProjects("production")).toEqual(published);
  expect(getVisibleProjects("test")).toEqual(published);
  expect(projects.find(({ slug }) => slug === "event-master")?.status).toBe("completed");
  expect(projects.find(({ slug }) => slug === "project-expiry")?.status).toBe("inDevelopment");
  expect(projects.find(({ slug }) => slug === "personal-automation")?.status).toBe("inDevelopment");
  expect(projects.find(({ slug }) => slug === "static-affairs")?.status).toBe("inDevelopment");
});

for (const [locale, alternate, workTitle, backLabel] of [
  ["en", "de", "Work", "Back to Work"],
  ["de", "en", "Projekte", "Zurück zu den Projekten"],
] as const) {
  test(`/${locale} exposes only approved work in production`, async ({ page }) => {
    const workPath = `/${locale}/work`;
    await page.goto(`/${locale}`);

    const selected = page.locator("#work");
    const workNav = page.locator(`header a[href="${workPath}"], footer a[href="${workPath}"]`);
    await expect(selected).toHaveCount(published.length > 0 ? 1 : 0);
    await expect(workNav).toHaveCount(published.length > 0 ? 3 : 0);
    for (const { slug } of drafts) {
      await expect(page.locator(`a[href="${workPath}/${slug}"]`)).toHaveCount(0);
    }

    if (published.length > 0) {
      const selectedGrid = selected.getByRole("list");
      await expect(selectedGrid.getByRole("heading", { level: 3 }))
        .toHaveText(published.slice(0, 3).map(({ title }) => title));
      await expect(selected.locator(`a[href="${workPath}"]`)).toBeVisible();
      for (const [width, columns] of [[1440, /^\S+ \S+ \S+$/], [768, /^\S+ \S+$/], [320, /^\S+$/]] as const) {
        await page.setViewportSize({ width, height: 900 });
        await expect(selectedGrid).toHaveCSS("grid-template-columns", columns);
      }
    }

    const overview = await page.goto(workPath);
    if (published.length === 0) {
      expect(overview?.status()).toBe(404);
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /\bnoindex\b/);
      return;
    }

    expect(overview?.status()).toBe(200);
    await expect(page.getByRole("heading", { name: workTitle, level: 1 })).toBeVisible();
    await expect(page).toHaveTitle(`${workTitle} | Static Affairs`);
    const grid = page.getByRole("main").getByRole("list");
    await expect(grid.getByRole("heading", { level: 2 })).toHaveText(published.map(({ title }) => title));
    await page.setViewportSize({ width: 1440, height: 900 });
    await expect(grid).toHaveCSS("grid-template-columns", /^\S+ \S+$/);
    await page.setViewportSize({ width: 320, height: 720 });
    await expect(grid).toHaveCSS("grid-template-columns", /^\S+$/);

    const project = published[0];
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

  test(`/${locale}/work rejects draft and unknown slugs`, async ({ request }) => {
    for (const slug of [...drafts.map((project) => project.slug), "unknown-project"]) {
      const response = await request.get(`/${locale}/work/${slug}`);
      expect(response.status()).toBe(404);
    }
  });
}

test("work routes reject unsupported locales", async ({ request }) => {
  for (const path of ["/fr/work", "/fr/work/event-master"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
  }
});
