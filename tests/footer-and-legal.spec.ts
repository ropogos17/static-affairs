import { expect, test } from "@playwright/test";

const localized = {
  en: {
    selfLanguage: "English",
    languageLabel: "Language",
    legalLabel: "Legal",
    location: "Munich, Germany",
    backToTop: "Back to top",
    pending: /pending approval/,
    sections: ["Services", "Approach", "About", "Contact"],
    legal: { impressum: "Legal Notice", privacy: "Privacy Policy" },
  },
  de: {
    selfLanguage: "Deutsch",
    languageLabel: "Sprache",
    legalLabel: "Rechtliches",
    location: "München, Deutschland",
    backToTop: "Nach oben",
    pending: /Freigabe .* steht noch aus/,
    sections: ["Leistungen", "Arbeitsweise", "Über mich", "Kontakt"],
    legal: { impressum: "Impressum", privacy: "Datenschutzerklärung" },
  },
};

test.describe("footer and legal pages without JavaScript", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });

  for (const [locale, alternate] of [["en", "de"], ["de", "en"]] as const) {
    const labels = localized[locale];
    const otherLabels = localized[alternate];

    for (const slug of ["impressum", "privacy"] as const) {
      test(`/${locale}/${slug} is linked, localized and excluded from indexing`, async ({ page }) => {
        await page.goto(`/${locale}`);

        const footer = page.getByRole("contentinfo");
        const legal = footer.getByRole("navigation", { name: labels.legalLabel, exact: true });
        const link = legal.getByRole("link", { name: labels.legal[slug], exact: true });
        await expect(link).toHaveAttribute("href", `/${locale}/${slug}`);
        await link.click();
        await expect(page).toHaveURL(`/${locale}/${slug}`);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page).toHaveTitle(`${labels.legal[slug]} | Static Affairs`);
        await expect(page.getByRole("heading", { name: labels.legal[slug], level: 1 })).toBeVisible();
        await expect(page.getByRole("main").getByText(labels.pending)).toBeVisible();
        await expect(page.locator('head meta[name="description"]')).toHaveAttribute("content", labels.pending);
        await expect(page.locator('head meta[name="robots"]')).toHaveAttribute("content", /\bnoindex\b/);
        await expect(page.locator('head link[rel="canonical"], head link[rel="alternate"][hreflang]')).toHaveCount(0);

        const languages = page.getByRole("navigation", { name: labels.languageLabel });
        const current = languages.getByRole("link", { name: labels.selfLanguage });
        await expect(current).toHaveAttribute("href", `/${locale}/${slug}`);
        await expect(current).toHaveAttribute("aria-current", "page");
        const other = languages.getByRole("link", { name: otherLabels.selfLanguage });
        await expect(other).toHaveAttribute("hreflang", alternate);
        await other.focus();
        await page.keyboard.press("Enter");
        await expect(page).toHaveURL(`/${alternate}/${slug}`);
        await expect(page.locator("html")).toHaveAttribute("lang", alternate);
        await expect(page.getByRole("heading", { name: otherLabels.legal[slug], level: 1 })).toBeVisible();
      });
    }

    test(`/${locale} subpage footer reaches the page top and localized homepage sections`, async ({ page }) => {
      await page.goto(`/${locale}/privacy`);
      const footer = page.getByRole("contentinfo");
      await expect(footer.getByText("Static Affairs", { exact: true })).toBeVisible();
      await expect(footer.getByText(labels.location, { exact: true })).toBeVisible();
      await expect(footer.getByText(/^© \d{4} Static Affairs$/)).toBeVisible();

      const navigation = footer.getByRole("navigation", { name: "Navigation", exact: true });
      await expect(navigation.locator(`a[href^="/${locale}#"]`)).toHaveText(labels.sections);
      for (const [index, section] of ["services", "approach", "about", "contact"].entries()) {
        await expect(navigation.getByRole("link", { name: labels.sections[index], exact: true }))
          .toHaveAttribute("href", `/${locale}#${section}`);
      }

      const backToTop = footer.getByRole("link", { name: labels.backToTop });
      await footer.getByRole("link", { name: labels.legal.privacy }).focus();
      await page.keyboard.press("Tab");
      await expect(backToTop).toBeFocused();
      await expect(backToTop).toHaveCSS("outline-style", "solid");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(`/${locale}/privacy#top`);
      await expect(page.getByRole("banner")).toBeFocused();
      await expect(page.getByRole("banner")).toBeInViewport();

      await navigation.getByRole("link", { name: labels.sections[3], exact: true }).click();
      await expect(page).toHaveURL(`/${locale}#contact`);
      await expect(page.getByRole("region", { name: labels.sections[3], exact: true })
        .getByRole("heading", { level: 2 })).toBeInViewport();
    });
  }
});

test("the mobile header reaches a localized homepage section from a legal page", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/de/impressum");

  const menu = page.getByRole("button", { name: "Menü" });
  await menu.click();
  await page.getByRole("navigation", { name: "Hauptnavigation" })
    .getByRole("link", { name: "Leistungen", exact: true }).click();
  await expect(page).toHaveURL("/de#services");
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await expect(page.getByRole("region", { name: "Leistungen", exact: true })
    .getByRole("heading", { level: 2 })).toBeInViewport();
});
