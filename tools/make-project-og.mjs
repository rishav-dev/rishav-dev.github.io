/**
 * Renders the link preview for every project page.
 *
 * Same approach as make-og.mjs: tools/og-project-template.html screenshotted
 * at 1200x630, once per project, into public/og/<slug>.png.
 *
 *   node tools/make-project-og.mjs
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

mkdirSync("public/og", { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
const url = pathToFileURL(resolve("tools/og-project-template.html")).href;
await page.goto(url, { waitUntil: "networkidle" });
const slugs = await page.evaluate(() => window.__slugs);
for (const slug of slugs) {
  await page.goto(`${url}?p=${slug}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `public/og/${slug}.png` });
  console.log("wrote", `public/og/${slug}.png`);
}
await browser.close();
