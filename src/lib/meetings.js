/**
 * Next meeting dates for a club that meets on the 1st and 3rd Tuesday
 * (or whatever weekday and week-of-month the config lists).
 *
 * "1st Tuesday" means the first Tuesday that falls inside the month,
 * and "3rd Tuesday" is 14 days later. Weekdays are calendar dates,
 * so they do not depend on the server's timezone. The clock time is
 * converted to a real instant in Europe/Dublin, including summer time.
 */

import { joinAnd, ordinal } from "./text.js";

const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

export function weekdayIndex(name) {
  const index = WEEKDAYS.indexOf(String(name).trim().toLowerCase());
  if (index < 0) {
    throw new Error(`Unknown weekday "${name}". Use a name such as "Tuesday".`);
  }
  return index;
}

export function nthWeekdayOfMonth(year, month, weekday, n) {
  const firstDow = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
  const day = 1 + ((weekday - firstDow + 7) % 7) + (n - 1) * 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (day > daysInMonth) return null;
  return day;
}

export function zonedParts(date, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const bag = {};
  for (const part of formatter.formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  let hour = Number(bag.hour);
  if (hour === 24) hour = 0;
  return {
    year: Number(bag.year),
    month: Number(bag.month),
    day: Number(bag.day),
    hour,
    minute: Number(bag.minute),
    second: Number(bag.second),
  };
}

/** Milliseconds to add to a UTC instant to reach the same numbers as the zone's wall clock. */
export function zoneOffsetMs(date, timeZone) {
  const parts = zonedParts(date, timeZone);
  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  return asUtc - date.getTime();
}

/** Wall-clock time in a timezone, as a UTC Date. */
export function zonedTimeToUtc(year, month, day, hour, minute, timeZone) {
  const wallAsUtc = Date.UTC(year, month - 1, day, hour, minute, 0);
  let utc = wallAsUtc;
  for (let pass = 0; pass < 3; pass += 1) {
    utc = wallAsUtc - zoneOffsetMs(new Date(utc), timeZone);
  }
  return new Date(utc);
}

export function isoWithOffset(date, timeZone) {
  const parts = zonedParts(date, timeZone);
  const offset = zoneOffsetMs(date, timeZone);
  const sign = offset >= 0 ? "+" : "-";
  const absolute = Math.abs(offset);
  const hours = String(Math.floor(absolute / 3_600_000)).padStart(2, "0");
  const minutes = String(Math.floor((absolute % 3_600_000) / 60_000)).padStart(2, "0");
  const pad = (value) => String(value).padStart(2, "0");
  return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}:${pad(parts.second)}${sign}${hours}:${minutes}`;
}

function parseTime(value, label) {
  const match = /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(value).trim());
  if (!match) {
    throw new Error(`Schedule ${label} must look like "19:00". Received "${value}".`);
  }
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

function assertTimezone(timeZone) {
  try {
    new Intl.DateTimeFormat("en-IE", { timeZone }).format(new Date());
  } catch {
    throw new Error(`Unknown timezone "${timeZone}". Use "Europe/Dublin".`);
  }
}

function normalizeOccurrences(list) {
  if (!Array.isArray(list) || list.length === 0) {
    throw new Error("Schedule occurrences must list which weeks of the month, for example [1, 3].");
  }
  const numbers = list.map((value) => Number(value));
  for (const number of numbers) {
    if (!Number.isInteger(number) || number < 1 || number > 5) {
      throw new Error(`Occurrence "${number}" must be a whole number from 1 to 5.`);
    }
  }
  return [...new Set(numbers)].sort((a, b) => a - b);
}

export function schedulePhrase(schedule) {
  const occurrences = normalizeOccurrences(schedule.occurrences);
  return `${joinAnd(occurrences.map((value) => ordinal(value)))} ${schedule.weekday}`;
}

export function scheduleSentence(schedule) {
  return `In person on the ${schedulePhrase(schedule)} of every month, ${schedule.timeRange}, Irish time.`;
}

function meetingStatus(meeting, now, timeZone) {
  if (now >= meeting.start && now < meeting.end) return "happening";
  const today = zonedParts(now, timeZone);
  if (today.year === meeting.year && today.month === meeting.month && today.day === meeting.day) {
    return "tonight";
  }
  return "upcoming";
}

export function meetingKicker(meeting, index) {
  const which = `${ordinal(meeting.occurrence)} ${meeting.weekdayName}`;
  if (meeting.status === "happening") return `Happening now · ${which}`;
  if (meeting.status === "tonight") return `Tonight · ${which}`;
  if (index === 0) return `Next meeting · ${which}`;
  return which;
}

export function splitDate(date, timeZone) {
  const parts = new Intl.DateTimeFormat("en-IE", {
    timeZone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).formatToParts(date);
  const get = (type) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    weekday: get("weekday"),
    day: get("day"),
    month: get("month"),
    year: get("year"),
  };
}

export function presentMeeting(meeting, index) {
  const parts = splitDate(meeting.start, meeting.timeZone);
  const view = { ...meeting, parts, weekdayName: parts.weekday };
  return {
    ...view,
    kicker: meetingKicker(view, index),
    heading: `${parts.weekday} ${parts.day} ${parts.month} ${parts.year}`,
    monthLine: `${parts.month} ${parts.year}`,
  };
}

/**
 * Meetings whose end time is still in the future, soonest first.
 * A meeting that has started but not finished is included and marked "happening".
 * A meeting later the same day is marked "tonight".
 */
export function upcomingMeetings(schedule, now = new Date(), count = schedule.upcomingCount ?? 6) {
  assertTimezone(schedule.timezone);
  const weekday = weekdayIndex(schedule.weekday);
  const occurrences = normalizeOccurrences(schedule.occurrences);
  const start = parseTime(schedule.start, "start");
  const end = parseTime(schedule.end, "end");
  if (end.hour * 60 + end.minute <= start.hour * 60 + start.minute) {
    throw new Error("Schedule end time must be later than the start time on the same evening.");
  }
  const limit = Number(count);
  if (!Number.isInteger(limit) || limit < 1 || limit > 24) {
    throw new Error("Ask for between 1 and 24 upcoming meetings.");
  }

  const today = zonedParts(now, schedule.timezone);
  let year = today.year;
  let month = today.month;
  const results = [];

  for (let guard = 0; guard < 36 && results.length < limit; guard += 1) {
    for (const occurrence of occurrences) {
      const day = nthWeekdayOfMonth(year, month, weekday, occurrence);
      if (day == null) continue;
      const startInstant = zonedTimeToUtc(year, month, day, start.hour, start.minute, schedule.timezone);
      const endInstant = zonedTimeToUtc(year, month, day, end.hour, end.minute, schedule.timezone);
      const meeting = {
        year,
        month,
        day,
        occurrence,
        weekdayName: schedule.weekday,
        timeZone: schedule.timezone,
        start: startInstant,
        end: endInstant,
      };
      if (endInstant > now) {
        results.push({ ...meeting, status: meetingStatus(meeting, now, schedule.timezone) });
        if (results.length === limit) break;
      }
    }
    month += 1;
    if (month > 12) {
      month = 1;
      year += 1;
    }
  }

  return results;
}

export function meetingsSignature(meetings) {
  return meetings.map((meeting) => `${meeting.start.toISOString()}|${meeting.status}`).join("|");
}
