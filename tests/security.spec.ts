import { expect, test } from "@playwright/test";
import { getPublicContactEmail, getPublicHttpsUrl } from "../src/config/public";

test("public links accept absolute HTTPS URLs with domain names", () => {
  expect(getPublicHttpsUrl(" HTTPS://BOOKING.EXAMPLE:443/intro?lang=de#time ")?.href)
    .toBe("https://booking.example/intro?lang=de#time");

  for (const value of [
    undefined,
    "http://booking.example/intro",
    "//booking.example/intro",
    "javascript:alert(1)",
    "https:///booking.example/intro",
    "https://user:password@booking.example/intro",
    "https://@booking.example/intro",
    "https://booking.example\\intro",
    "https://book\ning.example/intro",
    "https://booking.example:65536/intro",
    "https://booking..example/intro",
    "https://booking.internal/intro",
    "https://localhost/intro",
    "https://127.0.0.1/intro",
  ]) {
    expect(getPublicHttpsUrl(value)).toBeUndefined();
  }
});

test("public contact email accepts a single address without mailto parameters", () => {
  expect(getPublicContactEmail(" hello.team+consultation@static-affairs.example "))
    .toBe("hello.team+consultation@static-affairs.example");

  for (const value of [
    undefined,
    "mailto:hello@static-affairs.example",
    "hello@static-affairs.example?bcc=other@static-affairs.example",
    "hello%0d%0aBcc@static-affairs.example",
    "hello@static-affairs.example\r\nBcc: other@static-affairs.example",
    "hello@static-affairs.example@",
    "hello..team@static-affairs.example",
    "hello@-static-affairs.example",
    "hello@localhost",
  ]) {
    expect(getPublicContactEmail(value)).toBeUndefined();
  }
});

test("public responses carry security headers and omit framework and cookie headers", async ({ request }) => {
  const expectedPolicy = [
    "default-src 'none'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'none'",
  ].join("; ");

  for (const [path, status] of [["/", 308], ["/en", 200], ["/de", 200], ["/robots.txt", 200], ["/fr", 404]] as const) {
    const response = await request.get(path, { maxRedirects: 0 });
    expect(response.status(), path).toBe(status);
    const headers = response.headers();
    expect(headers["x-content-type-options"], path).toBe("nosniff");
    expect(headers["referrer-policy"], path).toBe("no-referrer");
    expect(headers["permissions-policy"], path)
      .toBe("camera=(), display-capture=(), geolocation=(), microphone=(), payment=(), usb=()");
    expect(headers["x-frame-options"], path).toBe("DENY");
    expect(headers["content-security-policy"], path).toBe(expectedPolicy);
    expect(headers["content-security-policy-report-only"], path).toBeUndefined();
    expect(headers["x-powered-by"], path).toBeUndefined();
    expect(headers["set-cookie"], path).toBeUndefined();
  }
});

test("the production CSP allows localized pages to hydrate and navigate", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");

  const englishMenu = page.getByRole("button", { name: "Menu", exact: true });
  await englishMenu.click();
  await expect(englishMenu).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Services" }).click();
  await expect(page).toHaveURL("/en#services");
  await expect(englishMenu).toHaveAttribute("aria-expanded", "false");

  await page.getByRole("link", { name: "Deutsch", exact: true }).click();
  await expect(page).toHaveURL("/de");
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  const germanMenu = page.getByRole("button", { name: "Menü", exact: true });
  await germanMenu.click();
  await expect(germanMenu).toHaveAttribute("aria-expanded", "true");
});

test("the production CSP blocks cross-origin scripts and eval", async ({ page }) => {
  const scriptOrigin = "https://csp-probe.example";
  const scriptUrl = `${scriptOrigin}/probe.js`;
  await page.route(scriptUrl, (route) => route.fulfill({
    contentType: "application/javascript",
    body: "document.documentElement.dataset.cspExternalExecuted = 'yes';",
  }));
  await page.goto("/en");

  await page.addScriptTag({ content: `
    document.addEventListener("securitypolicyviolation", (event) => {
      if (event.blockedURI === "eval") {
        document.documentElement.dataset.cspEvalViolation = event.disposition;
      }
      if (event.blockedURI.startsWith(${JSON.stringify(scriptOrigin)})) {
        document.documentElement.dataset.cspExternalViolation = event.disposition;
      }
    });

    document.addEventListener("run-csp-probe", () => {
      try {
        eval("1 + 1");
        document.documentElement.dataset.cspEvalResult = "executed";
      } catch (error) {
        document.documentElement.dataset.cspEvalResult = error.name;
      }

      const script = document.createElement("script");
      script.src = ${JSON.stringify(scriptUrl)};
      document.head.append(script);
    }, { once: true });
  ` });
  // Run the probe in a page task outside Playwright's DevTools evaluation.
  await page.evaluate(() => {
    setTimeout(() => document.dispatchEvent(new Event("run-csp-probe")), 0);
  });

  const documentElement = page.locator("html");
  await expect(documentElement).toHaveAttribute("data-csp-eval-result", "EvalError");
  await expect(documentElement).toHaveAttribute("data-csp-eval-violation", "enforce");
  await expect(documentElement).toHaveAttribute("data-csp-external-violation", "enforce");
  await expect(documentElement).not.toHaveAttribute("data-csp-external-executed", "yes");
});

test("localized homepages load without third-party requests or cookies", async ({ baseURL, context, page }) => {
  const origin = new URL(baseURL!).origin;
  const thirdPartyRequests: string[] = [];

  await context.route((url) => url.origin !== origin, async (route) => {
    thirdPartyRequests.push(route.request().url());
    await route.abort();
  });

  for (const locale of ["en", "de"]) {
    await page.goto(`/${locale}`);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
  }
  expect(thirdPartyRequests).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});
