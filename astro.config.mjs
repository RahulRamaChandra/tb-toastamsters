import { defineConfig } from "astro/config";
import club from "./src/data/club.js";
import { configuredSiteUrl } from "./src/lib/text.js";

const site = configuredSiteUrl(club.siteUrl);
const isBuild = process.argv.includes("build");

if (isBuild && !site) {
  console.warn(
    "\nTODO: Set siteUrl in src/data/club.js before launch so canonical and Open Graph URLs are absolute.\n",
  );
}

export default defineConfig({
  ...(site ? { site } : {}),
  compressHTML: true,
  build: {
    format: "directory",
  },
});
