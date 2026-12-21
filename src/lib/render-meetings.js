import { eventCopy, googleCalendarUrl, icsContent, icsDataUrl } from "./calendar.js";
import { presentMeeting } from "./meetings.js";
import { escapeHtml } from "./text.js";

function pad(value) {
  return String(value).padStart(2, "0");
}

export function renderMeetingCards(meetings, club) {
  const copy = eventCopy(club);
  return meetings
    .map((meeting, index) => {
      const view = presentMeeting(meeting, index);
      const uid = `tb-${club.clubNumber}-${view.start.toISOString()}`;
      const ics = icsContent({
        ...copy,
        start: view.start,
        end: view.end,
        uid,
      });
      const filename = `temple-bar-toastmasters-${view.year}-${pad(view.month)}-${pad(view.day)}.ics`;
      const google = googleCalendarUrl({
        ...copy,
        start: view.start,
        end: view.end,
      });
      const cardClass = index === 0 ? "meeting-card is-next" : "meeting-card";
      return `<li class="${cardClass}" data-start="${escapeHtml(view.start.toISOString())}" data-status="${escapeHtml(view.status)}">
        <p class="kicker">${escapeHtml(view.kicker)}</p>
        <h3>${escapeHtml(view.heading)}</h3>
        <p class="meeting-time">${escapeHtml(club.schedule.timeRange)} <span class="meeting-zone">Irish time</span></p>
        <p class="meeting-where">${escapeHtml(club.venue.name)}, ${escapeHtml(club.venue.street)}</p>
        <div class="meeting-actions">
          <a href="${escapeHtml(google)}" target="_blank" rel="noopener noreferrer">Add to Google Calendar<span class="sr-only"> (opens in a new tab)</span></a>
          <a href="${escapeHtml(icsDataUrl(ics))}" download="${escapeHtml(filename)}">Download .ics</a>
        </div>
      </li>`;
    })
    .join("");
}
