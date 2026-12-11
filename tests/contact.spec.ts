import { expect, test } from "@playwright/test";

const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL?.trim();
const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

for (const { locale, width, title, consultation, details, book, request, guidance } of [
  {
    locale: "en",
    width: 1440,
    title: "Contact",
    consultation: "Introductory consultation",
    details: ["30 minutes", "Online", "Free of charge", "No obligation"],
    book: "Book an introductory call",
    request: "Request an introductory call by email",
    guidance: "Please include your name, email address and a short project description in your message.",
  },
  {
    locale: "de",
    width: 390,
    title: "Kontakt",
    consultation: "Erstgespräch",
    details: ["30 Minuten", "Online", "Kostenlos", "Unverbindlich"],
    book: "Erstgespräch buchen",
    request: "Erstgespräch per E-Mail anfragen",
    guidance: "Bitte geben Sie in Ihrer Nachricht Ihren Namen, Ihre E-Mail-Adresse und eine kurze Beschreibung Ihres Projekts an.",
  },
]) {
  test(`/${locale} presents localized consultation terms and configured contact actions`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(`/${locale}#contact`);

    const contact = page.getByRole("region", { name: title, exact: true });
    const actions = contact.getByRole("link");
    const bookingAction = contact.getByRole("link", { name: book, exact: true });
    const emailRequest = contact.getByRole("link", { name: request, exact: true });

    await expect(contact.getByRole("heading", { name: consultation })).toBeVisible();
    await expect(contact.locator("dd")).toHaveText(details);
    const horizontalOverflow = await page.locator("html").evaluate(
      (root) => root.scrollWidth - root.clientWidth,
    );
    expect(horizontalOverflow).toBe(0);
    await expect(actions).toHaveCount((bookingUrl || email ? 1 : 0) + (email ? 1 : 0));

    if (bookingUrl) {
      await expect(bookingAction).toHaveAttribute("href", new URL(bookingUrl).href);
    } else {
      await expect(bookingAction).toHaveCount(0);
    }

    if (email) {
      const emailLink = contact.getByRole("link", { name: email, exact: true });
      const directHref = new URL((await emailLink.getAttribute("href")) ?? "");
      expect(directHref.protocol).toBe("mailto:");
      expect(decodeURIComponent(directHref.pathname)).toBe(email);
      expect(directHref.search).toBe("");
      await expect(contact.getByText(guidance, { exact: true })).toBeVisible();
      await expect(emailLink).toHaveAccessibleDescription(guidance);

      if (!bookingUrl) {
        const requestHref = new URL((await emailRequest.getAttribute("href")) ?? "");
        expect(requestHref.protocol).toBe("mailto:");
        expect(decodeURIComponent(requestHref.pathname)).toBe(email);
        expect(requestHref.searchParams.get("subject")).toBe(consultation);
        await expect(emailRequest).toHaveAccessibleDescription(guidance);
      }
    } else {
      await expect(contact.getByText(guidance, { exact: true })).toHaveCount(0);
    }

    if (bookingUrl || !email) {
      await expect(emailRequest).toHaveCount(0);
    }

    await contact.focus();
    for (const action of await actions.all()) {
      await page.keyboard.press("Tab");
      await expect(action).toBeFocused();
      await expect(action).toHaveCSS("outline-style", "solid");
      await expect(action).toBeInViewport();
    }
  });
}
