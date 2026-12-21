import assert from "node:assert/strict";
import test from "node:test";
import club from "../src/data/club.js";
import {
  isoWithOffset,
  meetingsSignature,
  nthWeekdayOfMonth,
  presentMeeting,
  schedulePhrase,
  upcomingMeetings,
  zonedParts,
  zonedTimeToUtc,
} from "../src/lib/meetings.js";

const TZ = "Europe/Dublin";

const schedule = {
  timezone: TZ,
  weekday: "Tuesday",
  occurrences: [1, 3],
  start: "19:00",
  end: "21:00",
  timeRange: "7:00 PM to 9:00 PM",
  upcomingCount: 6,
};

function bruteNthWeekday(year, month, weekday, n) {
  let seen = 0;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  for (let day = 1; day <= daysInMonth; day += 1) {
    if (new Date(Date.UTC(year, month - 1, day)).getUTCDay() === weekday) {
      seen += 1;
      if (seen === n) return day;
    }
  }
  return null;
}

test("nth weekday matches a calendar scan, including months with no 5th Tuesday", () => {
  for (let year = 1995; year <= 2036; year += 1) {
    for (let month = 1; month <= 12; month += 1) {
      for (const n of [1, 2, 3, 4, 5]) {
        assert.equal(nthWeekdayOfMonth(year, month, 2, n), bruteNthWeekday(year, month, 2, n));
      }
    }
  }
});

test("7:00 PM Dublin is 19:00 UTC in winter and 18:00 UTC in summer", () => {
  const winter = zonedTimeToUtc(2026, 1, 20, 19, 0, TZ);
  assert.equal(winter.toISOString(), "2026-01-20T19:00:00.000Z");
  assert.equal(isoWithOffset(winter, TZ), "2026-01-20T19:00:00+00:00");

  const summer = zonedTimeToUtc(2026, 7, 21, 19, 0, TZ);
  assert.equal(summer.toISOString(), "2026-07-21T18:00:00.000Z");
  assert.equal(isoWithOffset(summer, TZ), "2026-07-21T19:00:00+01:00");

  for (const month of [1, 3, 4, 6, 7, 10, 12]) {
    for (const day of [1, 15, 28]) {
      const date = zonedTimeToUtc(2026, month, day, 19, 0, TZ);
      const parts = zonedParts(date, TZ);
      assert.equal(parts.hour, 19, `${month}-${day}`);
      assert.equal(parts.minute, 0);
      assert.equal(parts.day, day);
      assert.equal(parts.month, month);
    }
  }
});

test("15 December 2026 is the 3rd Tuesday and is still upcoming at 12:19 UTC", () => {
  assert.equal(new Date(Date.UTC(2026, 11, 1)).getUTCDay(), 2);
  assert.equal(new Date(Date.UTC(2026, 11, 15)).getUTCDay(), 2);

  const now = new Date("2026-12-15T12:19:00.000Z");
  const meetings = upcomingMeetings(schedule, now, 4);
  const first = meetings[0];

  assert.equal(first.year, 2026);
  assert.equal(first.month, 12);
  assert.equal(first.day, 15);
  assert.equal(first.occurrence, 3);
  assert.equal(first.status, "tonight");
  assert.equal(first.start.toISOString(), "2026-12-15T19:00:00.000Z");
  assert.equal(first.end.toISOString(), "2026-12-15T21:00:00.000Z");

  const view = presentMeeting(first, 0);
  assert.equal(view.heading, "Tuesday 15 December 2026");
  assert.equal(view.kicker, "Tonight · 3rd Tuesday");
  assert.equal(view.parts.day, "15");
  assert.equal(view.monthLine, "December 2026");

  assert.equal(meetings[1].year, 2027);
  assert.equal(meetings[1].month, 1);
  assert.equal(meetings[1].occurrence, 1);
  assert.equal(meetings[1].status, "upcoming");
  assert.equal(presentMeeting(meetings[1], 1).kicker, "1st Tuesday");
});

test("a meeting is happening from the start until, but not including, the end", () => {
  const start = zonedTimeToUtc(2026, 12, 15, 19, 0, TZ);
  const end = zonedTimeToUtc(2026, 12, 15, 21, 0, TZ);

  assert.equal(upcomingMeetings(schedule, start, 1)[0].status, "happening");
  assert.equal(upcomingMeetings(schedule, new Date(end.getTime() - 1), 1)[0].status, "happening");
  assert.equal(upcomingMeetings(schedule, new Date(start.getTime() - 1), 1)[0].status, "tonight");

  const after = upcomingMeetings(schedule, end, 1)[0];
  assert.notEqual(`${after.year}-${after.month}-${after.day}`, "2026-12-15");
  assert.equal(after.year, 2027);
  assert.equal(after.month, 1);
  assert.equal(after.occurrence, 1);
  assert.equal(presentMeeting(after, 0).kicker.startsWith("Next meeting"), true);
});

test("summer evenings stay on the Dublin calendar date", () => {
  const now = new Date("2026-07-31T23:30:00.000Z");
  const parts = zonedParts(now, TZ);
  assert.equal(parts.day, 1);
  assert.equal(parts.month, 8);
  const next = upcomingMeetings(schedule, now, 1)[0];
  assert.equal(next.month, 8);
  assert.equal(next.year, 2026);
  assert.equal(new Date(Date.UTC(next.year, next.month - 1, next.day)).getUTCDay(), 2);
  assert.equal(zonedParts(next.start, TZ).hour, 19);
  assert.equal(next.start.getUTCHours(), 18);
});

test("the club schedule agrees with the published pattern", () => {
  assert.equal(schedulePhrase(club.schedule), "1st and 3rd Tuesday");
  assert.equal(schedulePhrase({ ...club.schedule, occurrences: [3, 1] }), "1st and 3rd Tuesday");
  const now = new Date("2026-12-15T12:19:00.000Z");
  const [first] = upcomingMeetings(club.schedule, now, 6);
  assert.equal(first.day, 15);
  assert.equal(first.status, "tonight");
  assert.equal(upcomingMeetings(club.schedule, now).length, 6);
});

test("meetings stay in order and only include future 1st and 3rd Tuesdays", () => {
  const now = new Date("2026-01-06T12:00:00.000Z");
  const meetings = upcomingMeetings(schedule, now, 10);
  assert.equal(meetings.length, 10);
  for (let index = 1; index < meetings.length; index += 1) {
    assert.ok(meetings[index].start > meetings[index - 1].start);
  }
  for (const meeting of meetings) {
    assert.ok(meeting.end > now);
    assert.ok(meeting.occurrence === 1 || meeting.occurrence === 3);
    assert.equal(new Date(Date.UTC(meeting.year, meeting.month - 1, meeting.day)).getUTCDay(), 2);
    assert.equal(zonedParts(meeting.start, TZ).hour, 19);
  }
  assert.notEqual(meetingsSignature(meetings), meetingsSignature(upcomingMeetings(schedule, meetings[0].end, 10)));
});

test("bad schedule values name the field an officer should fix", () => {
  assert.throws(() => upcomingMeetings({ ...schedule, weekday: "Tueday" }, new Date(), 1), /Tuesday/);
  assert.throws(() => upcomingMeetings({ ...schedule, start: "7pm" }, new Date(), 1), /19:00/);
  assert.throws(() => upcomingMeetings({ ...schedule, occurrences: [] }, new Date(), 1), /1, 3/);
  assert.throws(() => upcomingMeetings({ ...schedule, timezone: "Europe/Dubln" }, new Date(), 1), /Europe\/Dublin/);
});
