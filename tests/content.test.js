import assert from "node:assert/strict";
import test from "node:test";
import club from "../src/data/club.js";
import { eventCopy, googleCalendarUrl, icsContent } from "../src/lib/calendar.js";
import { directionsUrl, osmEmbedUrl } from "../src/lib/maps.js";
import { upcomingMeetings } from "../src/lib/meetings.js";
import { renderMeetingCards } from "../src/lib/render-meetings.js";
import { buildSchema } from "../src/lib/schema.js";
import { absoluteFromSiteUrl, withBase } from "../src/lib/paths.js";
import { formatChartered, guestFeeLine, isConfiguredEmail, isTodo } from "../src/lib/text.js";

test("published facts stay in the config and are not mixed with private contact details", () => {
  assert.equal(club.name, "Temple Bar Toastmasters");
  assert.equal(club.officialListingName, "IE Templebar Toastmasters");
  assert.equal(club.clubNumber, "00004193");
  assert.equal(club.district, "71");
  assert.equal(club.area, "C57");
  assert.equal(formatChartered(club.chartered), "1 March 1995");
  assert.equal(club.venue.street, "56 Aungier Street");
  assert.equal(club.venue.eircode, "D02 T258");
  assert.equal(club.venue.name, "The Carmelite Centre");
  assert.equal(club.hero.primaryCta.label, "Visit as a guest");
  assert.deepEqual(club.benefits, [
    "Be a confident speaker",
    "Gain an edge in your career",
    "Communicate effectively",
    "Prepare for job interviews",
  ]);
  assert.deepEqual(club.howWeHelp, [
    "Regular opportunities to speak",
    "A planned programme",
    "Mentoring and coaching",
    "Friendly supportive feedback",
    "Practice hosting a meeting",
    "Different speaking situations",
  ]);
  assert.equal(club.welcome, "Open to all members of the public, no obligation, all levels welcome.");
  assert.equal(club.fees.firstVisit.value, "Free");
  assert.equal(club.fees.laterVisit.value, "€6");
  assert.equal(club.links.meetup, "https://www.meetup.com/temple-bar-toastmasters-meetup-group/");
  assert.equal(club.links.meetupRating, "4.7");
  assert.equal(club.links.meetupMembers, "1,387+");
  assert.equal(club.links.toastmasters, "https://www.toastmasters.org/Find-a-Club/4193-ie-templebar-toastmasters");
  assert.equal(club.links.linkedin, "https://linkedin.com/in/temple-bar-toastmasters-dublin");
  assert.equal(club.contact.organiser, "Luke Binns");
  assert.equal(club.contact.role, "Organiser");
  assert.equal(isTodo(club.contact.email), true);
  assert.equal(isConfiguredEmail(club.contact.email), false);
  assert.equal(isTodo(club.fees.membership.value), true);
  assert.equal(club.siteUrl, "https://rahulramachandra.github.io/tb-toastamsters");
  assert.equal(club.tagline, "Where Leaders Are Made");
  assert.equal(club.logo.src, "/toastmasters-international-logo.png");
  assert.equal(club.logo.alt, "Toastmasters International");
  assert.equal(club.disclaimer.includes("not an official website of Toastmasters International"), true);
  assert.equal(
    club.disclaimer.includes(
      "The information on this website is for the sole use of Toastmasters’ members for Toastmasters business only.",
    ),
    true,
  );
  assert.equal(JSON.stringify(club).includes("+353"), false);
  assert.equal(Object.hasOwn(club.contact, "phone"), false);
  assert.ok(club.seo.description.length <= 160, club.seo.description.length);
  assert.equal(guestFeeLine(club.fees), "First visit free, then €6 at the door.");
});

test("structured data uses the next Dublin meeting and leaves the placeholder email out", () => {
  const now = new Date("2026-12-15T12:19:00.000Z");
  const next = upcomingMeetings(club.schedule, now, 1)[0];
  const schema = buildSchema(club, next);
  const json = JSON.stringify(schema);
  assert.equal(json.includes("TODO"), false);
  assert.equal(json.includes("mailto"), false);
  assert.equal(json.includes("telephone"), false);
  assert.match(json, /00004193/);
  assert.match(json, /D02 T258/);
  assert.match(json, /Luke Binns/);
  assert.match(json, /2026-12-15T19:00:00\+00:00/);
  assert.match(json, /"price":"0"/);
  assert.match(json, /"price":"6"/);
});

test("meeting cards escape text and link the 15 December 2026 evening", () => {
  const now = new Date("2026-12-15T12:19:00.000Z");
  const meetings = upcomingMeetings(club.schedule, now, 1);
  const hostile = {
    ...club,
    venue: { ...club.venue, name: `<script>alert("x")</script>` },
  };
  const html = renderMeetingCards(meetings, hostile);
  assert.equal(html.includes("<script>"), false);
  assert.match(html, /&lt;script&gt;/);
  assert.match(html, /data-start="2026-12-15T19:00:00.000Z"/);
  assert.match(html, /Tonight · 3rd Tuesday/);
  assert.match(html, /Tuesday 15 December 2026/);

  const copy = eventCopy(club);
  const url = googleCalendarUrl({ ...copy, start: meetings[0].start, end: meetings[0].end });
  assert.match(url, /20261215T190000Z/);
  assert.match(url, /20261215T210000Z/);
  const ics = icsContent({
    ...copy,
    start: meetings[0].start,
    end: meetings[0].end,
    uid: "tb-test",
  });
  assert.match(ics, /DTSTART:20261215T190000Z/);
  assert.match(ics, /56 Aungier Street/);
});

test("preview URLs keep the GitHub Pages project path", () => {
  assert.equal(withBase("/", "/tb-toastamsters/"), "/tb-toastamsters/");
  assert.equal(withBase("/#top", "/tb-toastamsters/"), "/tb-toastamsters/#top");
  assert.equal(
    withBase("/toastmasters-international-logo.png", "/tb-toastamsters/"),
    "/tb-toastamsters/toastmasters-international-logo.png",
  );
  assert.equal(withBase("#main", "/tb-toastamsters/"), "#main");
  assert.equal(
    absoluteFromSiteUrl(club.siteUrl, "/"),
    "https://rahulramachandra.github.io/tb-toastamsters/",
  );
  assert.equal(
    absoluteFromSiteUrl(club.siteUrl, "/og.png"),
    "https://rahulramachandra.github.io/tb-toastamsters/og.png",
  );
});

test("the map pin is the Carmelite Community Centre on Aungier Street", () => {
  const embed = osmEmbedUrl(club.venue.lat, club.venue.lon);
  assert.match(embed, /openstreetmap\.org\/export\/embed\.html/);
  assert.match(embed, /53\.3400422/);
  assert.match(embed, /-6\.2659976/);
  const directions = directionsUrl(club.venue);
  assert.match(directions, /google\.com\/maps\/dir/);
  assert.match(directions, /Aungier/);
});
