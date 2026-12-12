type PublicConfig = {
  bookingUrl?: string;
  contactEmail?: string;
  indexingOrigin?: string;
  showDraftProjects: boolean;
};

const domainName = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z](?:[a-z0-9-]{0,61}[a-z0-9])?$/i;

function isPublicDomain(hostname: string): boolean {
  return hostname.length <= 253 && domainName.test(hostname) &&
    !/\.(?:local|localhost|internal|home\.arpa)$/i.test(hostname);
}

export function getPublicHttpsUrl(input: string | undefined): URL | undefined {
  const value = input?.trim() ?? "";
  // Check the authority before URL parsing can normalize malformed URLs.
  if (!/^https:\/\/[a-z0-9.-]+(?::[0-9]+)?(?:[/?#]|$)/i.test(value) || /[\s\\\p{Cc}]/u.test(value)) return;

  const url = URL.parse(value);
  return url && isPublicDomain(url.hostname) ? url : undefined;
}

export function getPublicContactEmail(input: string | undefined): string | undefined {
  const value = input?.trim() ?? "";
  const [localPart, hostname, extra] = value.split("@");
  if (
    value.length > 254 || localPart.length > 64 ||
    !/^[a-z0-9_+'-]+(?:\.[a-z0-9_+'-]+)*$/i.test(localPart) ||
    !hostname || !isPublicDomain(hostname) || extra !== undefined
  ) return;

  return value;
}

export function getIndexingOrigin(env: NodeJS.ProcessEnv): string | undefined {
  if (
    env.NODE_ENV !== "production" ||
    env.SITE_INDEXING_ENABLED !== "true" ||
    (env.VERCEL_ENV !== undefined && env.VERCEL_ENV !== "production")
  ) return;

  const value = env.SITE_ORIGIN?.trim() ?? "";
  if (!/^https:\/\/[^/?#]+\/?$/i.test(value)) return;

  return getPublicHttpsUrl(value)?.origin;
}

export function shouldShowDraftProjects(env: NodeJS.ProcessEnv): boolean {
  return env.SITE_INDEXING_ENABLED !== "true" &&
    (env.NODE_ENV === "development" || env.SITE_SHOW_DRAFT_PROJECTS === "true");
}

export const publicConfig: PublicConfig = {
  indexingOrigin: getIndexingOrigin(process.env),
  showDraftProjects: shouldShowDraftProjects(process.env),
  bookingUrl: getPublicHttpsUrl(process.env.NEXT_PUBLIC_BOOKING_URL)?.href,
  contactEmail: getPublicContactEmail(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
};
