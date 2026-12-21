/** Small text helpers shared by the page, the date calculator, and tests. */

export function isTodo(value) {
  if (typeof value !== "string") return true;
  const trimmed = value.trim();
  return trimmed.length === 0 || /^todo\b/i.test(trimmed);
}

export function isConfiguredEmail(value) {
  if (isTodo(value)) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
}

/** Absolute public site URL when club.siteUrl has been set. Otherwise null. */
export function configuredSiteUrl(siteUrl) {
  if (isTodo(siteUrl)) return null;
  const trimmed = String(siteUrl).trim().replace(/\/+$/, "");
  if (!/^https?:\/\/[^\s/]+/i.test(trimmed)) return null;
  return trimmed;
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function ordinal(n) {
  const number = Number(n);
  const mod100 = number % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${number}th`;
  switch (number % 10) {
    case 1:
      return `${number}st`;
    case 2:
      return `${number}nd`;
    case 3:
      return `${number}rd`;
    default:
      return `${number}th`;
  }
}

export function joinAnd(items) {
  if (items.length === 0) return "";
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`;
}

export function formatChartered(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(isoDate));
  if (!match) throw new Error(`Charter date must look like 1995-03-01. Received "${isoDate}".`);
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  const parts = new Intl.DateTimeFormat("en-IE", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return `${get("day")} ${get("month")} ${get("year")}`;
}

export function guestFeeLine(fees) {
  const first = String(fees.firstVisit.value).trim();
  const later = String(fees.laterVisit.value).trim();
  const firstPhrase = first.toLowerCase() === "free" ? "free" : first;
  return `First visit ${firstPhrase}, then ${later} at the door.`;
}
