import { mkdir, copyFile } from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";
import club from "../src/data/club.js";
import { presentMeeting, upcomingMeetings } from "../src/lib/meetings.js";

const require = createRequire(import.meta.url);
const axePath = require.resolve("axe-core/axe.min.js");
const baseUrl = process.env.SITE_URL || "http://127.0.0.1:4321/tb-toastamsters/";
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const shotDir = path.join(root, "docs", "screenshots");
const artifactDir = "/opt/cursor/artifacts";

function installFakeNow(fixed) {
  const RealDate = Date;
  function FakeDate(...args) {
    if (args.length === 0) return new RealDate(fixed);
    return new RealDate(...args);
  }
  FakeDate.UTC = RealDate.UTC;
  FakeDate.parse = RealDate.parse;
  FakeDate.now = () => fixed;
  FakeDate.prototype = RealDate.prototype;
  window.Date = FakeDate;
}

async function prepare(page) {
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.locator("#meeting-list li").first().waitFor();
  const fontOk = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('700 48px "Montserrat Variable"');
  });
  if (!fontOk) throw new Error("Montserrat did not load.");
}

async function assertNoOverflow(page, label) {
  const box = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    clientWidth: document.documentElement.clientWidth,
  }));
  if (box.scrollWidth > box.clientWidth + 1) {
    throw new Error(`${label} overflows horizontally (${box.scrollWidth} > ${box.clientWidth}).`);
  }
}

async function axe(page, label) {
  await page.addScriptTag({ path: axePath });
  const results = await page.evaluate(async () =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    }),
  );
  const serious = results.violations.filter((item) => item.impact === "serious" || item.impact === "critical");
  if (serious.length) {
    const report = serious
      .map((item) => `${item.id}: ${item.help}\n${item.nodes.map((node) => `  ${node.html}`).join("\n")}`)
      .join("\n");
    throw new Error(`Accessibility issues on ${label}:\n${report}`);
  }
  const moderate = results.violations.filter((item) => item.impact === "moderate");
  if (moderate.length) {
    console.log(
      `Moderate axe notes (${label}):`,
      moderate.map((item) => item.id).join(", "),
    );
  }
}

async function assertClock(context, iso) {
  const expected = upcomingMeetings(club.schedule, new Date(iso), 1)[0];
  const view = presentMeeting(expected, 0);
  const page = await context.newPage({ viewport: { width: 1280, height: 800 } });
  await context.addInitScript(installFakeNow, new Date(iso).getTime());
  await page.goto(baseUrl, { waitUntil: "domcontentloaded" });
  await page.waitForFunction(
    (start) => document.querySelector("#meeting-list [data-start]")?.getAttribute("data-start") === start,
    expected.start.toISOString(),
  );
  const status = await page.locator("#meeting-list [data-start]").first().getAttribute("data-status");
  const kicker = await page.locator("#ticket-kicker").evaluate((node) => node.textContent.trim());
  if (status !== expected.status) {
    throw new Error(`${iso}: status ${status}, expected ${expected.status}`);
  }
  if (kicker !== view.kicker) {
    throw new Error(`${iso}: kicker "${kicker}", expected "${view.kicker}"`);
  }
  await page.close();
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  await mkdir(shotDir, { recursive: true });
  await mkdir(artifactDir, { recursive: true });

  const desktop = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await prepare(desktop);
  await assertNoOverflow(desktop, "desktop 1440");
  await axe(desktop, "desktop");
  await desktop.screenshot({ path: path.join(shotDir, "desktop.png") });
  await desktop.screenshot({ path: path.join(shotDir, "desktop-full.png"), fullPage: true });
  await desktop.close();

  for (const width of [320, 390, 768, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    await prepare(page);
    await assertNoOverflow(page, `width ${width}`);
    await page.close();
  }

  const mobile = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await prepare(mobile);
  await axe(mobile, "mobile");
  await mobile.screenshot({ path: path.join(shotDir, "mobile.png") });
  await mobile.screenshot({ path: path.join(shotDir, "mobile-full.png"), fullPage: true });

  await mobile.locator(".nav-toggle").click();
  await mobile.locator("#site-nav").waitFor({ state: "visible" });
  const expanded = await mobile.locator(".nav-toggle").getAttribute("aria-expanded");
  if (expanded !== "true") throw new Error("Menu button did not expand.");
  await mobile.screenshot({ path: path.join(shotDir, "mobile-menu.png") });
  await mobile.keyboard.press("Escape");
  if ((await mobile.locator(".nav-toggle").getAttribute("aria-expanded")) !== "false") {
    throw new Error("Escape did not close the menu.");
  }

  await mobile.locator("#faq summary").first().click();
  if (!(await mobile.locator("#faq details").first().evaluate((node) => node.open))) {
    throw new Error("FAQ item did not open.");
  }

  await mobile.locator("#contact-form button").click();
  await mobile.locator("#form-status").waitFor();
  const status = await mobile.locator("#form-status").innerText();
  if (!status.includes("not connected")) {
    throw new Error(`Unexpected form status: ${status}`);
  }
  await mobile.close();

  for (const iso of ["2026-03-03T18:30:00.000Z", "2026-03-03T21:30:00.000Z", "2026-12-15T19:30:00.000Z"]) {
    const context = await browser.newContext();
    await assertClock(context, iso);
    await context.close();
  }

  for (const name of ["desktop.png", "desktop-full.png", "mobile.png", "mobile-full.png", "mobile-menu.png"]) {
    await copyFile(path.join(shotDir, name), path.join(artifactDir, name));
  }
  console.log("Verified layout, dates, menu, FAQ, form, and accessibility.");
} finally {
  await browser.close();
}
