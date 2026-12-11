import { expect, test, type Locator } from "@playwright/test";
import { getVisibleProjects } from "../content/projects";

const hasPublishedWork = getVisibleProjects("production").length > 0;

async function expectVisibleFocus(locator: Locator) {
  await expect(locator).toBeFocused();
  await expect(locator).toHaveCSS("outline-style", "solid");
  await expect(locator).toHaveCSS("outline-width", "2px");
  await expect(locator).toHaveCSS("outline-offset", "3px");
  await expect(locator).toHaveCSS("outline-color", "rgb(47, 111, 119)");
}

test.describe("mobile section links without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

  test("the localized header exposes the section links directly", async ({ page }) => {
    await page.goto("/de");
    await expect(page.getByRole("button", { name: "Menü" })).toHaveCount(0);
    const navigation = page.getByRole("navigation", { name: "Hauptnavigation" });
    await navigation.getByRole("link", { name: "Leistungen" }).click();
    await expect(page).toHaveURL("/de#services");
    await expect(page.getByRole("heading", { name: "Wobei ich Sie unterstützen kann.", level: 2 })).toBeInViewport();

    await navigation.getByRole("link", { name: "Arbeitsweise", exact: true }).click();
    await expect(page).toHaveURL("/de#approach");
    const approach = page.getByRole("region", { name: "So arbeite ich" });
    await expect(approach).toBeFocused();
    await expect(approach.getByRole("heading", { level: 2 })).toBeInViewport();
  });
});

for (const {
  locale,
  navigationLabel,
  menuLabel,
  skipLabel,
  languageLabel,
  sections,
  workName,
  approachLabel,
  heroLinks,
  otherLocale,
  otherLanguage,
} of [
  {
    locale: "en",
    navigationLabel: "Main navigation",
    menuLabel: "Menu",
    skipLabel: "Skip to main content",
    languageLabel: "Language",
    sections: ["Services", "Approach", "About", "Contact"],
    workName: "Work",
    approachLabel: "How I work",
    heroLinks: ["Discuss your project", "Explore services"],
    otherLocale: "de",
    otherLanguage: "Deutsch",
  },
  {
    locale: "de",
    navigationLabel: "Hauptnavigation",
    menuLabel: "Menü",
    skipLabel: "Zum Hauptinhalt springen",
    languageLabel: "Sprache",
    sections: ["Leistungen", "Arbeitsweise", "Über mich", "Kontakt"],
    workName: "Projekte",
    approachLabel: "So arbeite ich",
    heroLinks: ["Projekt besprechen", "Leistungen entdecken"],
    otherLocale: "en",
    otherLanguage: "English",
  },
]) {
  const navigationNames = hasPublishedWork
    ? [sections[0], workName, ...sections.slice(1)]
    : sections;

  test(`/${locale} desktop header reaches each localized section`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${locale}`);

    await page.keyboard.press("Tab");
    await expectVisibleFocus(page.getByRole("link", { name: skipLabel }));
    await page.keyboard.press("Enter");
    await expect(page.getByRole("main")).toBeFocused();
    await expect(page).toHaveURL(`/${locale}#main-content`);

    const navigation = page.getByRole("navigation", { name: navigationLabel });
    await expect(navigation.getByRole("link")).toHaveText(navigationNames);
    await expect(page.getByRole("button", { name: menuLabel })).toHaveCount(0);

    for (const [index, hash] of ["services", "approach", "about", "contact"].entries()) {
      const link = navigation.getByRole("link", { name: sections[index], exact: true });
      await expect(link).toHaveAttribute("href", `/${locale}#${hash}`);
      await link.click();
      await expect(page).toHaveURL(`/${locale}#${hash}`);
      const section = page.getByRole("region", {
        name: hash === "approach" ? approachLabel : sections[index],
        exact: true,
      });
      await expect(section).toBeFocused();
      await expect(section.getByRole("heading", { level: 2 })).toBeInViewport();
    }

    await page.getByRole("banner").getByRole("link", { name: "Static Affairs" }).click();
    await expect(page).toHaveURL(`/${locale}`);
  });

  test(`/${locale} mobile disclosure has native keyboard behavior and no focus trap`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${locale}`);

    const afterHeader = page.getByRole("main").getByRole("link", { name: heroLinks[0], exact: true });
    const toggle = page.getByRole("button", { name: menuLabel, exact: true });
    const navigation = page.getByRole("navigation", { name: navigationLabel });
    const panel = page.locator("#mobile-navigation");
    const languages = page.getByRole("navigation", { name: languageLabel });
    const german = languages.getByRole("link", { name: "Deutsch" });
    await expect(toggle).toHaveAttribute("aria-controls", "mobile-navigation");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await expect(navigation).toHaveCount(0);

    await german.focus();
    await page.keyboard.press("Tab");
    await expectVisibleFocus(toggle);
    await page.keyboard.press("Tab");
    await expectVisibleFocus(afterHeader);
    await page.keyboard.press("Shift+Tab");
    await expectVisibleFocus(toggle);

    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expectVisibleFocus(toggle);
    await page.keyboard.press("Enter");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Enter");
    await expect(navigation.getByRole("link")).toHaveText(navigationNames);
    for (const section of navigationNames) {
      await page.keyboard.press("Tab");
      await expectVisibleFocus(navigation.getByRole("link", { name: section, exact: true }));
    }
    await page.keyboard.press("Tab");
    await expectVisibleFocus(afterHeader);
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expectVisibleFocus(afterHeader);

    await page.keyboard.press("Shift+Tab");
    await expectVisibleFocus(toggle);
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expectVisibleFocus(toggle);
    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await page.keyboard.press("Space");
    await page.keyboard.press("Tab");
    await expectVisibleFocus(navigation.getByRole("link", { name: sections[0], exact: true }));
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(panel).toBeHidden();
    await expectVisibleFocus(toggle);

    await page.keyboard.press("Space");
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expectVisibleFocus(toggle);
    await page.keyboard.press("Shift+Tab");
    await expectVisibleFocus(german);
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expectVisibleFocus(german);

    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`/${locale}#services`);
    await expect(panel).toBeHidden();
    const destination = page.getByRole("region", { name: sections[0], exact: true });
    await expectVisibleFocus(destination);
    await expect(destination.getByRole("heading", { level: 2 })).toBeInViewport();

    await toggle.focus();
    await page.keyboard.press("Enter");
    const approachTabs = navigationNames.indexOf(sections[1]) + 1;
    for (let tab = 0; tab < approachTabs; tab++) await page.keyboard.press("Tab");
    await expectVisibleFocus(navigation.getByRole("link", { name: sections[1], exact: true }));
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`/${locale}#approach`);
    await expect(panel).toBeHidden();
    const approach = page.getByRole("region", { name: approachLabel, exact: true });
    await expectVisibleFocus(approach);
    await expect(approach.getByRole("heading", { level: 2 })).toBeInViewport();
  });

  test(`/${locale} hero actions reach the existing sections by keyboard`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const main = page.getByRole("main");
    for (const [index, hash, section] of [
      [0, "contact", sections[3]],
      [1, "services", sections[0]],
    ] as const) {
      await page.goto(`/${locale}`);
      await page.keyboard.press("Tab");
      await expectVisibleFocus(page.getByRole("link", { name: skipLabel, exact: true }));
      await page.keyboard.press("Enter");
      await expect(main).toBeFocused();
      for (const label of heroLinks.slice(0, index + 1)) {
        await page.keyboard.press("Tab");
        await expectVisibleFocus(main.getByRole("link", { name: label, exact: true }));
      }
      const action = main.getByRole("link", { name: heroLinks[index], exact: true });
      await expect(action).toHaveAttribute("href", `#${hash}`);
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(`/${locale}#${hash}`);
      const destination = main.getByRole("region", { name: section, exact: true });
      await expectVisibleFocus(destination);
      await expect(destination.getByRole("heading", { level: 2 })).toBeInViewport();
    }
  });

  test(`/${locale} hands off keyboard focus in both directions at the navigation breakpoint`, async ({ page }) => {
    const breakpoint = 880;
    await page.setViewportSize({ width: breakpoint - 1, height: 900 });
    await page.goto(`/${locale}`);

    const toggle = page.getByRole("button", { name: menuLabel, exact: true });
    const navigation = page.getByRole("navigation", { name: navigationLabel });
    const [services, approach, about] = sections.map((name) =>
      navigation.getByRole("link", { name, exact: true }),
    );
    const language = page.getByRole("navigation", { name: languageLabel })
      .getByRole("link", { name: "Deutsch" });

    await language.focus();
    await page.keyboard.press("Tab");
    await expectVisibleFocus(toggle);
    await page.setViewportSize({ width: breakpoint, height: 900 });
    await expectVisibleFocus(services);

    await page.setViewportSize({ width: breakpoint - 1, height: 900 });
    await expectVisibleFocus(toggle);
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    for (const [link, name] of [[approach, sections[1]], [about, sections[2]]] as const) {
      await page.keyboard.press("Enter");
      const tabs = navigationNames.indexOf(name) + 1;
      for (let tab = 0; tab < tabs; tab++) await page.keyboard.press("Tab");
      await expectVisibleFocus(link);
      await page.setViewportSize({ width: breakpoint, height: 900 });
      await expectVisibleFocus(link);
      await expect(page.locator("#mobile-navigation")).toHaveAttribute("hidden", "");

      await page.setViewportSize({ width: breakpoint - 1, height: 900 });
      await expectVisibleFocus(toggle);
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(navigation).toHaveCount(0);
    }

    await page.keyboard.press("Enter");
    await page.keyboard.press("Shift+Tab");
    await expectVisibleFocus(language);
    await page.setViewportSize({ width: breakpoint, height: 900 });
    await expect(page.locator("#mobile-navigation")).toHaveAttribute("hidden", "");
    await expectVisibleFocus(language);
    await page.setViewportSize({ width: breakpoint - 1, height: 900 });
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expectVisibleFocus(language);

    const main = page.getByRole("main");
    await main.focus();
    await page.setViewportSize({ width: breakpoint, height: 900 });
    await expect(navigation).toBeVisible();
    await expect(main).toBeFocused();
    await page.setViewportSize({ width: breakpoint - 1, height: 900 });
    await expect(toggle).toBeVisible();
    await expect(main).toBeFocused();
  });

  test(`/${locale} mobile disclosure dismisses on pointer activation and locale switch`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(`/${locale}`);
    const toggle = page.getByRole("button", { name: menuLabel, exact: true });
    const navigation = page.getByRole("navigation", { name: navigationLabel });

    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.getByRole("heading", { level: 1 }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(navigation).toHaveCount(0);

    await toggle.click();
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await navigation.getByRole("link", { name: sections[3], exact: true }).click();
    await expect(page).toHaveURL(`/${locale}#contact`);
    const destination = page.getByRole("region", { name: sections[3], exact: true });
    await expect(destination).toBeFocused();
    await expect(destination.getByRole("heading", { level: 2 })).toBeInViewport();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    const languages = page.getByRole("navigation", { name: languageLabel });
    const alternate = languages.getByRole("link", { name: otherLanguage, exact: true });
    await alternate.click();
    await expect(page).toHaveURL(`/${otherLocale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", otherLocale);
    await expect(page.getByRole("button")).toHaveAttribute("aria-expanded", "false");
  });
}
