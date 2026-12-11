type PublicConfig = {
  bookingUrl?: string;
  contactEmail?: string;
  indexingOrigin?: string;
};

export function getIndexingOrigin(env: NodeJS.ProcessEnv): string | undefined {
  if (
    env.NODE_ENV !== "production" ||
    env.SITE_INDEXING_ENABLED !== "true" ||
    (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "production")
  ) return;

  const value = env.SITE_ORIGIN?.trim() ?? "";
  if (!/^https?:\/\/[^/?#\\@\s]+\/?$/i.test(value)) return;

  const url = URL.parse(value);
  const domainName = /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z](?:[a-z0-9-]*[a-z0-9])?$/i;
  if (!url || !domainName.test(url.hostname) || /\.(?:local|localhost)$/i.test(url.hostname)) return;

  return url.origin;
}

const bookingUrl = URL.parse(process.env.NEXT_PUBLIC_BOOKING_URL?.trim() ?? "");
const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim();

export const publicConfig: PublicConfig = {
  indexingOrigin: getIndexingOrigin(process.env),
  bookingUrl:
    bookingUrl?.protocol === "https:" || bookingUrl?.protocol === "http:"
      ? bookingUrl.href
      : undefined,
  contactEmail:
    contactEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail)
      ? contactEmail
      : undefined,
};
