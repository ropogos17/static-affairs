import { expect, test, type Locator } from "@playwright/test";
import { getVisibleProjects } from "../content/projects";

const visibleProjects = getVisibleProjects();
const hasVisibleWork = visibleProjects.length > 0;

async function expectUnclippedText(locator: Locator) {
  await expect(locator).toBeVisible();
  const clipping = await locator.evaluate((element) => {
    const range = document.createRange();
    range.selectNodeContents(element);
    const lines = Array.from(range.getClientRects());
    if (lines.length === 0) return "No rendered text";

    // Measure the text against the padding box of each clipping container.
    // Allow one CSS pixel for the rounding of client dimensions.
    for (let box: Element | null = element; box; box = box.parentElement) {
      const { overflowX, overflowY } = getComputedStyle(box);
      if (overflowX === "visible" && overflowY === "visible") continue;

      const bounds = box.getBoundingClientRect();
      const left = bounds.left + box.clientLeft;
      const top = bounds.top + box.clientTop;
      const right = left + box.clientWidth;
      const bottom = top + box.clientHeight;

      for (const line of lines) {
        if (overflowX !== "visible" && (line.left < left - 1 || line.right > right + 1)) {
          return `Horizontal clipping by <${box.localName}>`;
        }
        if (overflowY !== "visible" && (line.top < top - 1 || line.bottom > bottom + 1)) {
          return `Vertical clipping by <${box.localName}>`;
        }
      }
    }

    return null;
  });
  expect(clipping, `Text should be unclipped in ${locator}`).toBeNull();
}

test("the root redirects to English regardless of the browser language", async ({
  request,
}) => {
  const response = await request.get("/", {
    headers: { "Accept-Language": "de" },
    maxRedirects: 0,
  });

  expect(response.status()).toBe(308);
  expect(response.headers().location).toBe("/en");

  const withQuery = await request.get("/?source=redirect-test", { maxRedirects: 0 });
  expect(withQuery.status()).toBe(308);
  expect(withQuery.headers().location).toBe("/en?source=redirect-test");
});

for (const {
  locale,
  description,
  heroEyebrow,
  heroTitle,
  heroDescription,
  serviceTitles,
  stageTitles,
  supportTitle,
  education,
  navigationName,
  menuLabel,
  sectionNavigationName,
  sectionNames,
  workName,
  alternateLocale,
  alternateLanguage,
} of [
  {
    locale: "en",
    description: "Independent software development",
    heroEyebrow: "Independent Software Developer · Munich",
    heroTitle: "Web applications, automation and integrations.",
    heroDescription: "I develop websites and internal tools, automate recurring tasks and connect existing systems. You work directly with me, from the first conversation to implementation.",
    serviceTitles: ["Web Development", "AI & Automation", "Backend & Integrations"],
    stageTitles: ["Discuss", "Plan", "Develop", "Deliver"],
    supportTitle: "Maintenance & ongoing support",
    education: "TUM · B.Sc. Informatics (in progress)",
    navigationName: "Language",
    menuLabel: "Menu",
    sectionNavigationName: "Main navigation",
    sectionNames: ["Services", "Approach", "About", "Contact"],
    workName: "Work",
    alternateLocale: "de",
    alternateLanguage: "Deutsch",
  },
  {
    locale: "de",
    description: "Freiberufliche Softwareentwicklung",
    heroEyebrow: "Freiberuflicher Softwareentwickler · München",
    heroTitle: "Webanwendungen, Automatisierung und Schnittstellen.",
    heroDescription: "Ich entwickle Websites und interne Anwendungen, automatisiere wiederkehrende Aufgaben und verbinde bestehende Systeme. Vom ersten Gespräch bis zur Umsetzung arbeiten Sie direkt mit mir zusammen.",
    serviceTitles: ["Webentwicklung", "KI & Automatisierung", "Backend & Integrationen"],
    stageTitles: ["Besprechen", "Planen", "Entwickeln", "Übergeben"],
    supportTitle: "Wartung & laufende Betreuung",
    education: "TUM · B.Sc. Informatik (laufend)",
    navigationName: "Sprache",
    menuLabel: "Menü",
    sectionNavigationName: "Hauptnavigation",
    sectionNames: ["Leistungen", "Arbeitsweise", "Über mich", "Kontakt"],
    workName: "Projekte",
    alternateLocale: "en",
    alternateLanguage: "English",
  },
]) {
  const navigationNames = hasVisibleWork
    ? [sectionNames[0], workName, ...sectionNames.slice(1)]
    : sectionNames;

  test(`/${locale} renders localized content and metadata`, async ({ page }) => {
    const response = await page.goto(`/${locale}`);

    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    const main = page.getByRole("main");
    await expect(main.getByText(heroEyebrow, { exact: true })).toBeVisible();
    await expect(main.getByRole("heading", { name: heroTitle, level: 1 })).toBeVisible();
    await expect(main.getByText(heroDescription, { exact: true })).toBeVisible();
    await expect(main.locator("#services").getByRole("heading", { level: 3 })).toHaveText(serviceTitles);
    const approach = main.locator("#approach");
    await expect(approach.getByRole("list").getByRole("heading", { level: 3 })).toHaveText(stageTitles);
    await expect(approach.getByRole("heading", { name: supportTitle, level: 3 })).toBeVisible();
    const about = main.locator("#about");
    await expect(about.getByRole("heading", { name: "Imre Palóczi", level: 3 })).toBeVisible();
    await expect(about.getByText(education, { exact: true })).toBeVisible();
    await expect(page).toHaveTitle(`Static Affairs | ${description}`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      description,
    );
  });

  for (const width of [320, 390, 1024, 1920]) {
    test(`/${locale} keeps enlarged text and language links usable at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 720 });
      await page.goto(`/${locale}`);

      const navigation = page.getByRole("navigation", { name: navigationName });
      const sectionNavigation = page.getByRole("navigation", { name: sectionNavigationName });
      const menu = page.getByRole("button", { name: menuLabel, exact: true });
      const text = [
        page.getByRole("banner").getByRole("link", { name: "Static Affairs", exact: true }),
        ...(await page.getByRole("main").locator("h1, h2, h3, p, a, dt, dd, ol li > span").all()),
        ...(await page.getByRole("contentinfo").locator("p, a").all()),
        navigation.getByRole("link", { name: "English", exact: true }),
        navigation.getByRole("link", { name: "Deutsch", exact: true }),
      ];

      for (const [label, css] of [
        ["200% text enlargement", "html { font-size: 200% !important; }"],
        [
          "200% text enlargement with text-spacing overrides",
          `
            body * {
              line-height: 1.5 !important;
              letter-spacing: 0.12em !important;
              word-spacing: 0.16em !important;
            }
            p { margin-block-end: 2em !important; }
          `,
        ],
      ]) {
        await test.step(label, async () => {
          await page.addStyleTag({ content: css });
          for (const expanded of [false, true]) {
            if (expanded) await menu.click();
            await expect(menu).toHaveAttribute("aria-expanded", String(expanded));
            const sectionLinks = sectionNavigation.getByRole("link");
            if (expanded) {
              await expect(sectionLinks).toHaveText(navigationNames);
              for (const name of navigationNames) {
                await expect(sectionNavigation.getByRole("link", { name, exact: true })).toBeVisible();
              }
            } else {
              await expect(sectionLinks).toHaveCount(0);
            }
            const horizontalOverflow = await page.locator("html").evaluate(
              (root) => root.scrollWidth - root.clientWidth,
            );
            expect(horizontalOverflow).toBe(0);

            for (const locator of [...text, ...(await sectionLinks.all())]) {
              await expectUnclippedText(locator);
            }
          }
          await menu.click();
        });
      }

      await navigation.getByRole("link", { name: alternateLanguage }).click();
      await expect(page).toHaveURL(`/${alternateLocale}`);
      await expect(page.locator("html")).toHaveAttribute("lang", alternateLocale);
    });
  }
}

test("an unsupported locale returns HTTP 404", async ({ page }) => {
  const response = await page.goto("/fr");

  expect(response?.status()).toBe(404);
  await expect(page).toHaveURL("/fr");
});

test("the typography uses same-origin Geist Sans and Geist Mono without preloading Mono", async ({
  page,
}) => {
  const fontURLs: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "font") fontURLs.push(request.url());
  });

  await page.goto("/en");
  await page.evaluate(() => document.fonts.ready);
  const homepageUsesMono = visibleProjects.slice(0, 3).some(({ technologies }) => technologies?.length);
  expect(fontURLs).toHaveLength(homepageUsesMono ? 2 : 1);
  const loadedFamilies = await page.evaluate(async () => {
    const heading = document.querySelector("h1")!;
    const code = document.createElement("code");
    code.textContent = "const café = 'größer';";
    document.querySelector("main")!.append(code);

    return Promise.all(
      [heading, code].map(async (element) => {
        const { fontFamily, fontWeight, fontSize } = getComputedStyle(element);
        const [primaryFamily] = fontFamily.split(",");
        const primary = primaryFamily.replaceAll(/['"]/g, "").trim();
        // Loading the full stack also requires the optional local Arial fallback.
        const faces = await document.fonts.load(`${fontWeight} ${fontSize} ${primaryFamily}`);
        return faces.some((face) => face.family === primary && face.status === "loaded")
          ? primary
          : null;
      }),
    );
  });

  expect(loadedFamilies).toEqual([
    expect.stringMatching(/^GeistSans\b|^GeistSans_/i),
    expect.stringMatching(/^GeistMono\b|^GeistMono_/i),
  ]);
  expect(fontURLs).toHaveLength(2);
  const preloads = await page.locator('link[rel="preload"][as="font"]').evaluateAll(
    (links) => links.map((link) => (link as HTMLLinkElement).href),
  );
  // Resolve the heading font's source independently of the order of font requests.
  const sansURL = await page.evaluate((sansFamily) => {
    for (const sheet of document.styleSheets) {
      for (const rule of sheet.cssRules) {
        if (!(rule instanceof CSSFontFaceRule)) continue;
        const family = rule.style.getPropertyValue("font-family").replaceAll(/['"]/g, "").trim();
        if (family !== sansFamily) continue;
        const source = rule.style.getPropertyValue("src").match(/url\(["']?([^"')]+)["']?\)/)?.[1];
        if (source) return new URL(source, sheet.href ?? document.baseURI).href;
      }
    }
    return null;
  }, loadedFamilies[0]);
  expect(fontURLs).toContain(sansURL);
  expect(preloads).toEqual([sansURL]);
  for (const url of fontURLs.map((value) => new URL(value))) {
    expect(url.origin).toBe(new URL(page.url()).origin);
    expect(url.pathname).toMatch(/\.woff2$/);
  }
});

test.describe("language switching without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the language links work in both directions with the keyboard", async ({ page }) => {
    await page.goto("/en");

    const englishNavigation = page.getByRole("navigation", { name: "Language" });
    const englishLink = englishNavigation.getByRole("link", { name: "English" });
    const germanLink = englishNavigation.getByRole("link", { name: "Deutsch" });
    await expect(englishLink).toHaveAttribute("aria-current", "page");
    await expect(germanLink).toHaveAttribute("lang", "de");
    await expect(germanLink).toHaveAttribute("hreflang", "de");

    const englishTabOrder = [
      "Skip to main content", "Static Affairs", "Services", ...(hasVisibleWork ? ["Work"] : []),
      "Approach", "About", "Contact",
    ];
    for (const name of englishTabOrder) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("banner").getByRole("link", { name, exact: true })).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(englishLink).toBeFocused();
    await expect(englishLink).toHaveCSS("outline-style", "solid");
    await expect(englishLink).toHaveCSS("outline-width", "2px");
    await expect(englishLink).toHaveCSS("outline-offset", "3px");
    await expect(englishLink).toHaveCSS("outline-color", "rgb(47, 111, 119)");
    await page.keyboard.press("Tab");
    await expect(germanLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/de");
    await expect(page.locator("html")).toHaveAttribute("lang", "de");

    const germanNavigation = page.getByRole("navigation", { name: "Sprache" });
    const returnLink = germanNavigation.getByRole("link", { name: "English" });
    await expect(germanNavigation.getByRole("link", { name: "Deutsch" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await expect(returnLink).toHaveAttribute("lang", "en");
    await expect(returnLink).toHaveAttribute("hreflang", "en");

    const germanTabOrder = [
      "Zum Hauptinhalt springen", "Static Affairs", "Leistungen", ...(hasVisibleWork ? ["Projekte"] : []),
      "Arbeitsweise", "Über mich", "Kontakt",
    ];
    for (const name of germanTabOrder) {
      await page.keyboard.press("Tab");
      await expect(page.getByRole("banner").getByRole("link", { name, exact: true })).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(returnLink).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL("/en");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  });
});
