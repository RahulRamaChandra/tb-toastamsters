/** Prefix a root-relative path with Astro's configured base URL. */

export function withBase(path = "/", baseUrl = import.meta.env?.BASE_URL || "/") {
  const base = String(baseUrl).endsWith("/") ? String(baseUrl) : `${baseUrl}/`;
  if (typeof path !== "string" || path.length === 0) return base;
  if (/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(path)) return path;

  const hashIndex = path.indexOf("#");
  const pathname = hashIndex === -1 ? path : path.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : path.slice(hashIndex);
  const cleaned = pathname.replace(/^\//, "");
  return `${cleaned ? `${base}${cleaned}` : base}${hash}`;
}

/** Join a public site URL (which may include a subpath) with a root-relative asset path. */
export function absoluteFromSiteUrl(siteUrl, path = "/") {
  const root = `${String(siteUrl).replace(/\/+$/, "")}/`;
  const cleaned = String(path).replace(/^\//, "");
  return new URL(cleaned || ".", root).href;
}
