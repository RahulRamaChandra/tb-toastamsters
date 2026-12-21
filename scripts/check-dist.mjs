import { readFileSync, statSync } from "node:fs";
import club from "../src/data/club.js";
import { meetingsSignature, presentMeeting, upcomingMeetings } from "../src/lib/meetings.js";

const html = readFileSync(new URL("../dist/index.html", import.meta.url), "utf8");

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
