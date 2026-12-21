import { defineConfig } from "astro/config";
import club from "./src/data/club.js";
import { configuredSiteUrl } from "./src/lib/text.js";

const publicUrl = configuredSiteUrl(club.siteUrl);
const isBuild = process.argv.includes("build");

if (isBuild && !publicUrl) {
  console.warn(
    "\nTODO: Set siteUrl in src/data/club.js before launch so canonical and Open Graph URLs are absolute.\n",
  );
}

export default defineConfig({
  site: "https://rahulramachandra.github.io",
  base: "/tb-toastamsters",
  compressHTML: true,
  build: {
    format: "directory",
  },
});
