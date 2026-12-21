# Temple Bar Toastmasters

Public website for Temple Bar Toastmasters, a Toastmasters club in Dublin. It is a small static site. Club officers can change the words, times, address, and links in one file.

![Desktop view of the Temple Bar Toastmasters homepage](docs/screenshots/desktop.png)

![Mobile view of the Temple Bar Toastmasters homepage](docs/screenshots/mobile.png)

This site is published by the club. It is not an official Toastmasters International website. The header uses the official Toastmasters International logo, unchanged, and the motto “Where Leaders Are Made”.

## Change the club details

Open [`src/data/club.js`](src/data/club.js). Edit the text between the quotes, save, and refresh the page. You do not need to edit the HTML.

Before the site is shared, search that file for `TODO`. Three placeholders are waiting:

| Field | What to put there |
| --- | --- |
| `siteUrl` | The public address of this website, starting with `https://`, with no slash at the end. Include the GitHub Pages project path while the site is previewed at `https://rahulramachandra.github.io/tb-toastamsters`. This turns on the canonical link and makes social-media previews use a full image address. |
| `contact.email` | A club email address. Until this is a real address, the contact form tells visitors to use Meetup. Do not add a personal phone number. |
| `fees.membership` | The membership fee the club wants to publish. Leave `TODO` if the figure is not confirmed. Do not guess a number. The page shows “To be added” while it is `TODO`. |

Other fields you will edit most often:

- `schedule` — weekday, which weeks of the month (`1` and `3`), and the start and end times. The upcoming dates are calculated from this block. If you change `start` or `end`, also change `timeRange` so the sentence on the page matches.
- `venue` — the meeting place, including the map pin (`lat` and `lon`).
- `benefits`, `howWeHelp`, `agenda`, `roles`, and `faq` — the lists and questions.
- `links` — Meetup, the Toastmasters International club page, and LinkedIn. `meetupRating` and `meetupMembers` are typed in by hand. Update them when you want the site to show newer Meetup figures.
- `contact.organiser` — the organiser’s name.
- `hero` — the large headline and the short introduction.
- `tagline` — keep “Where Leaders Are Made”. That is the Toastmasters motto. Do not replace it with a club slogan.
- `logo` — points at the official logo file in `public/`. Do not recolour it, crop it, or swap in a redrawn mark.
- `disclaimer` — keep this. The footer has to carry the Toastmasters website notice and say the site is not an official Toastmasters International site.

If you change the meeting time, the venue, the fee, or the organiser, update the matching FAQ answer as well. Those answers are written out in full so you can edit them.

## See the site on your computer

You need [Node.js](https://nodejs.org/) 20 or newer.

```bash
npm install
npm run dev
```

Open http://127.0.0.1:4321/tb-toastamsters/

Stop the server with Ctrl+C.

## How the next meeting date is calculated

The site lists the 1st and 3rd Tuesday of each month (or whatever `schedule.weekday` and `schedule.occurrences` say). The 1st Tuesday is the first Tuesday that falls in that month. The 3rd Tuesday is 14 days later.

Times use Irish time (`Europe/Dublin`), including summer time. A meeting stays on the list until 9:00 PM. If you open the page during a meeting, that evening is marked “Happening now”. After it ends, the following meeting moves up.

The dates are calculated when the site is built, and again in the visitor’s browser, so a page that has been online for a while still shows the next real dates.

Check the calculator with:

```bash
npm test
```

You do not need the tests for a wording change. Run them after you change the schedule.

## Publish the site

The preview build is configured for the GitHub Pages project URL `https://rahulramachandra.github.io/tb-toastamsters`. `astro.config.mjs` sets `site` and `base` for that path, and `public/CNAME` is omitted so Pages does not bind `tb-toastmasters.ie`.

Build the files you will upload:

```bash
npm run build
```

The finished site is the `dist` folder.

### Netlify, the simple way

1. Run `npm run build`.
2. Open [Netlify Drop](https://app.netlify.com/drop).
3. Drag the `dist` folder onto the page.

Netlify gives you an address. Put that address in `siteUrl`, run the build again, and upload `dist` again.

### Netlify or Vercel from Git

Connect this repository. Use these settings if the host does not detect them:

- Build command: `npm run build`
- Publish directory: `dist`
- Node.js 20 or newer

`netlify.toml` and `vercel.json` already record that. Each time you push a change to `src/data/club.js`, the host can publish the new site.

Then set `siteUrl` to the address they give you and push once more.

## What not to add

- Do not add the Toastmasters International logo, and do not redraw it.
- Do not add personal phone numbers or private email addresses.
- Do not invent member stories, attendance figures, or star ratings. The Meetup numbers on the page are only the ones you type into `src/data/club.js`.

## For a technical helper

| Path | What it is |
| --- | --- |
| `src/data/club.js` | All club content |
| `src/lib/meetings.js` | Next-meeting calculation |
| `src/pages/index.astro` | The page |
| `src/styles/global.css` | The design |
| `public/` | Icon, social image, map files |

```bash
npm test          # date calculator, content checks, colour contrast
npm run build     # write dist/
npm run preview   # serve dist/ at http://127.0.0.1:4321/tb-toastamsters/
npm run assets    # redraw the social image and icons (needs Google Chrome)
npm run screenshots
```

`npm run screenshots` needs the preview server running and Google Chrome. It checks the date logic in the browser, the mobile menu, the FAQ, the contact form, horizontal scrolling, and WCAG AA issues with axe. Screenshots are written to `docs/screenshots/`.

The shots in `docs/screenshots/` were taken on 15 December 2026, a third Tuesday, before 7:00 PM Irish time, so the ticket says “Tonight”.
