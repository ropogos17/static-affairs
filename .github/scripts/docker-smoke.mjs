import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { getIndexingOrigin, getPublicContactEmail, getPublicHttpsUrl } from "../../src/config/public.ts";

function docker(...args) {
  return execFileSync("docker", args, { encoding: "utf8" }).trim();
}

const container = docker("compose", "ps", "-q", "web");
const [details] = JSON.parse(docker("inspect", container));
assert.equal(details.State.Health.Status, "healthy");
assert.equal(details.HostConfig.Memory, 512 * 1024 * 1024);
assert.equal(details.HostConfig.RestartPolicy.Name, "unless-stopped");
assert.ok(Number(docker("compose", "exec", "-T", "web", "id", "-u")) > 0);
assert.equal(docker("compose", "port", "web", "3000"), "127.0.0.1:3100");

const baseUrl = "http://127.0.0.1:3100";

async function request(path) {
  return fetch(new URL(path, baseUrl), { redirect: "manual", signal: AbortSignal.timeout(10_000) });
}

async function get(path) {
  const response = await request(path);
  assert.equal(response.status, 200, `HTTP status for ${path}`);
  return response.text();
}

const redirect = await request("/");
assert.equal(redirect.status, 308);
assert.equal(redirect.headers.get("location"), "/en");
await redirect.body?.cancel();

const [english, german, sitemap, robots] = await Promise.all([
  get("/en"), get("/de"), get("/sitemap.xml"), get("/robots.txt"),
]);
assert.ok(english.includes('<html lang="en"'), "English document language");
assert.ok(german.includes('<html lang="de"'), "German document language");

const stylesheet = english.match(/\/_next\/static\/[^"\s]+\.css/)?.[0];
assert.ok(stylesheet, "Next.js stylesheet URL");
await get(stylesheet);

const origin = getIndexingOrigin({ ...process.env, NODE_ENV: "production" });
if (origin) {
  assert.ok(english.includes('<meta name="robots" content="index, follow"'), "Indexable robots metadata");
  assert.ok(english.includes(`rel="canonical" href="${origin}/en"`), "English canonical URL");
  assert.ok(sitemap.includes(`<loc>${origin}/en</loc>`), "English sitemap entry");
  assert.ok(robots.includes(`Sitemap: ${origin}/sitemap.xml`), "Sitemap URL in robots.txt");
} else {
  assert.ok(english.includes('<meta name="robots" content="noindex, follow"'), "Noindex robots metadata");
  assert.ok(!english.includes('rel="canonical"'), "Canonical is omitted for noindex");
  assert.ok(!sitemap.includes("<loc>"), "Sitemap is empty for noindex");
  assert.ok(!robots.includes("Sitemap:"), "Sitemap URL is omitted for noindex");
}

function escapeAttribute(value) {
  return value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

const email = getPublicContactEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL);
const booking = getPublicHttpsUrl(process.env.NEXT_PUBLIC_BOOKING_URL);
if (email) {
  const href = encodeURIComponent(email).replace("%40", "@");
  assert.ok(english.includes(`href="mailto:${escapeAttribute(href)}"`), "Public email link");
}
if (booking) {
  assert.ok(english.includes(`href="${escapeAttribute(booking.href)}"`), "Public booking link");
}
