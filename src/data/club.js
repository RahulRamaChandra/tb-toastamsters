/**
 * Temple Bar Toastmasters — site content
 *
 * Club officers: this is the file to edit. Change the text, save, and refresh.
 * Search this file for TODO before the site is shared publicly.
 * Do not add a personal phone number or a private email address.
 * Keep the official logo file and the motto “Where Leaders Are Made”.
 * Do not recolour the logo or replace the motto with a club slogan.
 *
 * Full notes: README.md
 */

const club = {
  name: "Temple Bar Toastmasters",
  officialListingName: "IE Templebar Toastmasters",
  clubNumber: "00004193",
  district: "71",
  area: "C57",
  chartered: "1995-03-01",
  city: "Dublin",
  country: "Ireland",
  language: "en-IE",
  tagline: "Where Leaders Are Made",
  logo: {
    src: "/toastmasters-international-logo.png",
    alt: "Toastmasters International",
    width: 296,
    height: 248,
  },

  // Public preview address, including the GitHub Pages project path. No slash at the end.
  // Custom domain tb-toastmasters.ie stays unused until the club approves DNS.
  siteUrl: "https://rahulramachandra.github.io/tb-toastamsters",

  seo: {
    title: "Temple Bar Toastmasters | Dublin public speaking club",
    description:
      "Visit Temple Bar Toastmasters in Dublin. In person on the 1st and 3rd Tuesday, 7:00 PM to 9:00 PM, at the Carmelite Centre, Aungier Street. First visit free.",
  },

  hero: {
    lede: "A public speaking club in Dublin. Visitors are welcome.",
    primaryCta: { label: "Visit as a guest", href: "#upcoming" },
    secondaryCta: { label: "What happens at a meeting", href: "#meeting" },
  },

  // Dates on the page are calculated from this block. Keep weekday, start, and end together.
  schedule: {
    timezone: "Europe/Dublin",
    weekday: "Tuesday",
    occurrences: [1, 3],
    start: "19:00",
    end: "21:00",
    timeRange: "7:00 PM to 9:00 PM",
    upcomingCount: 6,
  },

  venue: {
    name: "The Carmelite Centre",
    alsoKnownAs: "Carmelite Community Centre",
    street: "56 Aungier Street",
    locality: "Dublin 2",
    eircode: "D02 T258",
    country: "Ireland",
    // Map pin for the Carmelite Community Centre at 56 Aungier Street (OpenStreetMap).
    lat: 53.3400422,
    lon: -6.2659976,
  },

  meetingFormat: "In person",

  welcome: "Open to all members of the public, no obligation, all levels welcome.",

  benefits: [
    "Be a confident speaker",
    "Gain an edge in your career",
    "Communicate effectively",
    "Prepare for job interviews",
  ],

  howWeHelp: [
    "Regular opportunities to speak",
    "A planned programme",
    "Mentoring and coaching",
    "Friendly supportive feedback",
    "Practice hosting a meeting",
    "Different speaking situations",
  ],

  fees: {
    firstVisit: {
      label: "First visit",
      value: "Free",
      amount: "0",
      detail: "Free for first-time guests.",
    },
    laterVisit: {
      label: "After that",
      value: "€6",
      amount: "6",
      detail: "€6 entry fee at the door after your first visit.",
    },
    // TODO: replace both TODO values when the club confirms the membership fee.
    // Do not guess a number. While they say TODO, the page shows “To be added”.
    membership: {
      label: "Full membership",
      value: "TODO",
      detail: "TODO",
    },
  },

  agendaIntro:
    "A typical Toastmasters meeting includes prepared speeches, Table Topics impromptu speaking, and evaluations. Members also take roles that keep the evening running.",

  agenda: [
    {
      title: "Prepared speeches",
      text: "Members deliver speeches they have prepared before the meeting.",
    },
    {
      title: "Table Topics",
      text: "Impromptu speaking. A topic is offered and people respond in the moment.",
    },
    {
      title: "Evaluations",
      text: "Speakers receive feedback on their speeches.",
    },
  ],

  rolesIntro: "Members practice hosting the meeting by taking roles like these.",

  roles: [
    {
      title: "Toastmaster of the evening",
      text: "Hosts the meeting and introduces each part of the programme.",
    },
    {
      title: "Timer",
      text: "Keeps track of speaking time.",
    },
    {
      title: "Grammarian",
      text: "Listens for how language is used.",
    },
  ],

  links: {
    meetup: "https://www.meetup.com/temple-bar-toastmasters-meetup-group/",
    // Typed by hand, not fetched live. Update them when you want newer Meetup figures shown.
    meetupRating: "4.7",
    meetupMembers: "1,387+",
    toastmasters: "https://www.toastmasters.org/Find-a-Club/4193-ie-templebar-toastmasters",
    linkedin: "https://linkedin.com/in/temple-bar-toastmasters-dublin",
  },

  contact: {
    organiser: "Luke Binns",
    role: "Organiser",
    // TODO: set a club email address to turn the contact form into a real email link.
    // Do not put a personal phone number here.
    email: "TODO",
  },

  nav: [
    { label: "About", href: "#about" },
    { label: "Meeting", href: "#meeting" },
    { label: "Upcoming", href: "#upcoming" },
    { label: "Fees", href: "#membership" },
    { label: "Location", href: "#location" },
    { label: "FAQ", href: "#faq" },
    { label: "Contact", href: "#contact" },
  ],

  // If you change the schedule, venue, fee, or organiser, update the matching answer too.
  faq: [
    {
      question: "When does the club meet?",
      answer:
        "Temple Bar Toastmasters meets in person on the 1st and 3rd Tuesday of every month, from 7:00 PM to 9:00 PM, Irish time.",
    },
    {
      question: "Where does the club meet?",
      answer:
        "At the Carmelite Centre (Carmelite Community Centre), 56 Aungier Street, Dublin 2, D02 T258.",
    },
    {
      question: "Can I visit as a guest?",
      answer:
        "Yes. Meetings are open to all members of the public. Your first visit is free, there is no obligation, and all levels are welcome. After your first visit the entry fee is €6 at the door.",
    },
    {
      question: "What happens at a meeting?",
      answer:
        "A typical evening includes prepared speeches, Table Topics impromptu speaking, and evaluations. Members also take roles such as Toastmaster of the evening, timer, and grammarian.",
    },
    {
      question: "Who is the club for?",
      answer:
        "All levels are welcome. People come to be confident speakers, communicate effectively, prepare for job interviews, and gain an edge in their careers.",
    },
    {
      question: "How do I contact the organiser?",
      answer:
        "Luke Binns is the organiser. The public way to reach the club is the Meetup group. The form on this page stays a placeholder until a club email address is added.",
    },
    {
      question: "Is this an official Toastmasters International website?",
      answer:
        "No. This website is published by the club. It is not an official Toastmasters International website. The club is listed as IE Templebar Toastmasters, club number 00004193, District 71, Area C57, chartered on 1 March 1995. The Toastmasters motto is Where Leaders Are Made.",
    },
  ],

  // Required club-website wording from the Toastmasters brand manual, plus the club identification.
  disclaimer:
    "The information on this website is for the sole use of Toastmasters’ members for Toastmasters business only. It is not to be used for solicitation and distribution of non-Toastmasters material or information. Temple Bar Toastmasters is club number 00004193 of Toastmasters International (listed as IE Templebar Toastmasters, District 71, Area C57). This website is published by the club. It is not an official website of Toastmasters International. The Toastmasters name and logo are trademarks of Toastmasters International.",
};

export default club;
