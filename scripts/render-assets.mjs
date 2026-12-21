import { readFileSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const publicDir = path.join(root, "public");

function fontUrl(file) {
  return pathToFileURL(path.join(root, "node_modules", file)).href;
}

const montserrat = fontUrl("@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2");
const sourceSans = fontUrl("@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2");
const logoPath = path.join(publicDir, "toastmasters-international-logo.png");
const logo = `data:image/png;base64,${readFileSync(logoPath).toString("base64")}`;

const faces = `
  @font-face { font-family: Montserrat; src: url("${montserrat}") format("woff2"); font-weight: 100 900; font-style: normal; }
  @font-face { font-family: "Source Sans 3"; src: url("${sourceSans}") format("woff2"); font-weight: 200 900; font-style: normal; }
  * { box-sizing: border-box; margin: 0; }
`;

function documentHtml(width, height, body) {
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<style>
${faces}
html, body { width: ${width}px; height: ${height}px; overflow: hidden; background: #ffffff; }
</style>
</head>
<body>${body}</body>
</html>`;
}

const ogBody = `
<div style="display:flex;height:630px;background:#ffffff;color:#004165;">
  <div style="width:16px;background:#004165;flex:none;"></div>
  <div style="flex:1;padding:56px 72px 52px;display:flex;flex-direction:column;">
    <img src="${logo}" alt="" width="148" height="124" style="width:148px;height:124px;" />
    <p style="margin-top:36px;font-family:Montserrat,sans-serif;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;font-size:22px;">Temple Bar Toastmasters</p>
    <h1 style="margin-top:14px;font-family:Montserrat,sans-serif;font-weight:700;font-size:78px;line-height:1.02;letter-spacing:-0.03em;">Where Leaders Are Made</h1>
    <p style="margin-top:auto;font-family:'Source Sans 3',sans-serif;font-size:30px;">1st and 3rd Tuesdays · 7:00–9:00 PM · Dublin</p>
    <p style="margin-top:8px;font-family:'Source Sans 3',sans-serif;font-size:26px;">The Carmelite Centre, 56 Aungier Street · First visit free</p>
  </div>
</div>`;

function iconBody(size) {
  const height = Math.round(size * 0.72);
  return `<div style="width:${size}px;height:${size}px;background:#ffffff;display:grid;place-items:center;"><img src="${logo}" alt="" style="height:${height}px;width:auto;" /></div>`;
}

async function shoot(page, { width, height, html, file }) {
  await page.setViewportSize({ width, height });
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: file, type: "png", clip: { x: 0, y: 0, width, height } });
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome",
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});

try {
  const page = await browser.newPage({ deviceScaleFactor: 1 });
  await mkdir(publicDir, { recursive: true });
  await shoot(page, {
    width: 1200,
    height: 630,
    html: documentHtml(1200, 630, ogBody),
    file: path.join(publicDir, "og.png"),
  });
  await shoot(page, {
    width: 32,
    height: 32,
    html: documentHtml(32, 32, iconBody(32)),
    file: path.join(publicDir, "favicon-32.png"),
  });
  await shoot(page, {
    width: 180,
    height: 180,
    html: documentHtml(180, 180, iconBody(180)),
    file: path.join(publicDir, "apple-touch-icon.png"),
  });
} finally {
  await browser.close();
}

console.log("Wrote public/og.png, favicon-32.png, and apple-touch-icon.png");
