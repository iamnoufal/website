const CANONICAL_PROD_URL = "https://noufal.dev";

/**
 * Returns the normalized canonical site origin without a trailing slash.
 * Ensures production canonicals, sitemaps, and robots never emit redirecting
 * subdomains (www/v3), http://, or local dev hosts.
 */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (!raw) return CANONICAL_PROD_URL;

  const clean = raw.replace(/\/+$/, "");

  if (
    process.env.NODE_ENV === "production" &&
    /localhost|127\.0\.0\.1/.test(clean)
  ) {
    return CANONICAL_PROD_URL;
  }

  if (/^https?:\/\/(www\.|v3\.)?noufal\.dev$/i.test(clean)) {
    return CANONICAL_PROD_URL;
  }

  return clean;
}

export const SITE_URL = getSiteUrl();
