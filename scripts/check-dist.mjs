import { existsSync, readFileSync, statSync } from "node:fs";
import club from "../src/data/club.js";
import { meetingsSignature, presentMeeting, upcomingMeetings } from "../src/lib/meetings.js";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");
const notFound = readFileSync(new URL("../dist/404.html", import.meta.url), "utf8");
const manifest = JSON.parse(readFileSync(new URL("../dist/site.webmanifest", import.meta.url), "utf8"));
const previewBase = "/tb-toastamsters";
const previewUrl = "https://rahulramachandra.github.io/tb-toastamsters";

const required = [
  "Visit as a guest",
  club.clubNumber,
  "District",
  club.area,
  club.officialListingName,
  "1 March 1995",
  club.venue.eircode,
  club.venue.street,
  "Carmelite",
  club.contact.organiser,
  "€6",
  club.links.meetup,
  club.links.toastmasters,
  club.links.linkedin,
  "not an official website of Toastmasters International",
  "Where Leaders Are Made",
  "toastmasters-international-logo.png",
  "Toastmasters International",
  'property="og:title"',
  'property="og:description"',
  'property="og:image"',
  'name="description"',
  "application/ld+json",
  "openstreetmap.org/export/embed.html",
  "Get directions",
  "Table Topics",
  "Grammarian",
  club.links.meetupMembers,
  club.links.meetupRating,
  "Placeholder",
  "This form is not connected yet",
  "Skip to content",
  `${previewUrl}/`,
  `${previewUrl}/og.png`,
  `${previewBase}/toastmasters-international-logo.png`,
  `${previewBase}/favicon-32.png`,
  `${previewBase}/apple-touch-icon.png`,
  `${previewBase}/site.webmanifest`,
  `${previewBase}/_astro/`,
];

const missing = required.filter((value) => !html.includes(value));
if (missing.length) {
  console.error("Built page is missing:\n" + missing.map((item) => `- ${item}`).join("\n"));
  process.exit(1);
}

const forbidden = ["mailto:", "lorem ipsum", "testimonial", "+353", "Speak with confidence"];
const found = forbidden.filter((value) => html.toLowerCase().includes(value.toLowerCase()));
if (found.length) {
  console.error("Built page contains forbidden text:\n" + found.join("\n"));
  process.exit(1);
}

if (!/<iframe[^>]*title=/.test(html)) {
  console.error("Map iframe is missing a title.");
  process.exit(1);
}

const next = presentMeeting(upcomingMeetings(club.schedule, new Date())[0], 0);
if (!html.includes(next.heading) || !html.includes(next.kicker)) {
  console.error(`Built page does not show the calculated next meeting (${next.kicker}, ${next.heading}).`);
  process.exit(1);
}
if (!html.includes(`data-signature="${meetingsSignature(upcomingMeetings(club.schedule, new Date()))}"`)) {
  console.error("Meeting list signature does not match the calculator.");
  process.exit(1);
}

function rootAbsolutePaths(markup) {
  return [...markup.matchAll(/\s(?:href|src)="(\/[^"]*)"/g)].map((match) => match[1]);
}

for (const [label, markup] of [
  ["index.html", html],
  ["404.html", notFound],
]) {
  const stray = rootAbsolutePaths(markup).filter(
    (path) => path !== previewBase && !path.startsWith(`${previewBase}/`),
  );
  if (stray.length) {
    console.error(`${label} has root-absolute paths outside ${previewBase}/:\n` + stray.join("\n"));
    process.exit(1);
  }
}

if (!notFound.includes(`href="${previewBase}/"`)) {
  console.error("404 page does not link back to the club under the project path.");
  process.exit(1);
}

if (manifest.start_url !== `${previewBase}/` || manifest.scope !== `${previewBase}/`) {
  console.error("Web manifest start_url or scope is not under the project path.");
  process.exit(1);
}
for (const icon of manifest.icons) {
  if (!String(icon.src).startsWith(`${previewBase}/`)) {
    console.error(`Web manifest icon is outside the project path: ${icon.src}`);
    process.exit(1);
  }
}

if (existsSync(new URL("../dist/CNAME", import.meta.url))) {
  console.error("dist/CNAME is present; GitHub Pages would bind the custom domain.");
  process.exit(1);
}

for (const file of [
  "dist/og.png",
  "dist/toastmasters-international-logo.png",
  "dist/favicon-32.png",
  "dist/apple-touch-icon.png",
]) {
  const info = statSync(new URL(`../${file}`, import.meta.url));
  if (info.size < 50) {
    console.error(`${file} looks empty.`);
    process.exit(1);
  }
}

console.log(`Built page includes ${next.kicker}: ${next.heading}.`);
