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
  const expectedReportOnlyPolicy = [
    "default-src 'none'",
    "script-src 'self'",
    "style-src 'self'",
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
    expect(headers["content-security-policy-report-only"], path).toBe(expectedReportOnlyPolicy);
    expect(headers["content-security-policy"], path).toBeUndefined();
    expect(headers["x-powered-by"], path).toBeUndefined();
    expect(headers["set-cookie"], path).toBeUndefined();
  }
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
