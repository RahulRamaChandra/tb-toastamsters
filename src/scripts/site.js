import club from "../data/club.js";
import { meetingsSignature, presentMeeting, upcomingMeetings } from "../lib/meetings.js";
import { renderMeetingCards } from "../lib/render-meetings.js";
import { isConfiguredEmail } from "../lib/text.js";

function setText(id, text) {
  const node = document.getElementById(id);
  if (node && node.textContent !== text) node.textContent = text;
}

function refreshMeetings() {
  const list = document.getElementById("meeting-list");
  const ticket = document.getElementById("next-meeting");
  if (!list && !ticket) return;

  const meetings = upcomingMeetings(club.schedule, new Date());
  if (meetings.length === 0) {
    const note = document.getElementById("meeting-error");
    if (note) note.hidden = false;
    return;
  }

  if (list) {
    const signature = meetingsSignature(meetings);
    if (list.dataset.signature !== signature) {
      list.innerHTML = renderMeetingCards(meetings, club);
      list.dataset.signature = signature;
    }
  }

  const first = meetings[0];
  if (!ticket) return;
  const ticketSig = `${first.start.toISOString()}|${first.status}`;
  if (ticket.dataset.ticketSig === ticketSig) return;
  const view = presentMeeting(first, 0);
  setText("ticket-kicker", view.kicker);
  setText("ticket-day", view.parts.day);
  setText("ticket-month", view.monthLine);
  setText("ticket-line", `${view.parts.weekday} · ${club.schedule.timeRange}`);
  ticket.dataset.ticketSig = ticketSig;
}

function setupNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const close = () => {
    nav.classList.remove("is-open");
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("nav-open");
  };

  const open = () => {
    nav.classList.add("is-open");
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
    document.body.classList.add("nav-open");
  };

  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") close();
    else open();
  });

  nav.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) close();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      close();
      toggle.focus();
    }
  });

  const desktop = window.matchMedia("(min-width: 1121px)");
  const onChange = () => {
    if (desktop.matches) close();
  };
  if (typeof desktop.addEventListener === "function") desktop.addEventListener("change", onChange);
}

function fieldMessage(input, emptyMessage, extra) {
  const error = document.getElementById(input.getAttribute("aria-errormessage") || "");
  const value = input.value.trim();
  let message = "";
  if (!value) message = emptyMessage;
  else if (extra) message = extra(value);
  if (message) {
    input.setAttribute("aria-invalid", "true");
    if (error) error.textContent = message;
    return false;
  }
  input.removeAttribute("aria-invalid");
  if (error) error.textContent = "";
  return true;
}

function setupForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!isConfiguredEmail(club.contact.email)) {
      if (status) {
        status.textContent = "This form is not connected yet. Please contact the club through the Meetup group.";
      }
      document.getElementById("meetup-contact")?.focus();
      return;
    }

    const name = form.querySelector("#guest-name");
    const email = form.querySelector("#guest-email");
    const message = form.querySelector("#guest-message");
    const nameOk = fieldMessage(name, "Please add your name.");
    const emailOk = fieldMessage(email, "Please add your email address.", (value) =>
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? "" : "That email address does not look complete.",
    );
    const messageOk = fieldMessage(message, "Please add a short message.");
    if (!nameOk || !emailOk || !messageOk) {
      const firstInvalid = form.querySelector("[aria-invalid='true']");
      if (firstInvalid instanceof HTMLElement) firstInvalid.focus();
      return;
    }

    const body = `Name: ${name.value.trim()}\nEmail: ${email.value.trim()}\n\n${message.value.trim()}`;
    const href = `mailto:${club.contact.email.trim()}?subject=${encodeURIComponent("Visiting Temple Bar Toastmasters")}&body=${encodeURIComponent(body)}`;
    if (status) {
      status.textContent = "Your email app should open with this message. If it does not, use the Meetup group.";
    }
    window.location.href = href;
  });
}

try {
  refreshMeetings();
} catch (error) {
  console.error(error);
  const note = document.getElementById("meeting-error");
  if (note) note.hidden = false;
}

setupNav();
setupForm();
