/** Calendar links for one meeting. Times are UTC instants, so summer time stays correct. */

import { guestFeeLine } from "./text.js";

function icsUtc(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(value) {
  return String(value)
    .replaceAll("\\", "\\\\")
    .replaceAll("\r\n", "\n")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}

function foldLine(line) {
  if (line.length <= 73) return line;
  let output = line.slice(0, 73);
  let index = 73;
  while (index < line.length) {
    output += `\r\n ${line.slice(index, index + 72)}`;
    index += 72;
  }
  return output;
}

export function googleCalendarUrl({ title, start, end, description, location }) {
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${icsUtc(start)}/${icsUtc(end)}`,
    details: description,
    location,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function icsContent({ title, start, end, description, location, uid }) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Temple Bar Toastmasters//Club website//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${icsUtc(new Date())}`,
    `DTSTART:${icsUtc(start)}`,
    `DTEND:${icsUtc(end)}`,
    `SUMMARY:${escapeIcs(title)}`,
    `LOCATION:${escapeIcs(location)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n");
}

export function icsDataUrl(ics) {
  return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
}

export function eventCopy(club) {
  const venue = club.venue;
  return {
    title: `${club.name} meeting`,
    location: `${venue.name}, ${venue.street}, ${venue.locality}, ${venue.eircode}`,
    description: [
      `${club.name} (${club.officialListingName}).`,
      `${club.schedule.timeRange} Irish time.`,
      guestFeeLine(club.fees),
      club.links.meetup,
    ].join("\n"),
  };
}
