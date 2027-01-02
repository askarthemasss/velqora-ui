import assert from "node:assert/strict";
import {assertComponentNames} from "./scripts/component-catalog.mjs";
import { chromium } from "playwright-core";

const base = process.env.BASE || "http://localhost:4173";
const widths = [320, 390, 768, 1024, 1440, 1920];
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const failures = [];
let checked = 0;
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
  page.setDefaultTimeout(15000);
  page.on("pageerror", (error) => failures.push({ url: page.url(), error: error.message }));
  await page.goto(base + "/#Select");
  await page.locator(".sample").waitFor();
  const components = await page.locator(".rail > a").evaluateAll((links) => links.map((link) => link.hash));
  assertComponentNames(components.map(name=>name.slice(1)));
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      const isDark = () => page.locator(".shell").evaluate((element) => element.classList.contains("dark"));
      if (await isDark() !== dark) {
        await page.getByRole("button", { name: dark ? "Dark mode" : "Light mode", exact: true }).click();
        await page.waitForFunction((value) => document.querySelector(".shell").classList.contains("dark") === value, dark);
      }
      for (const hash of components) {
        await page.evaluate((next) => { location.hash = next; }, hash);
        await page.waitForFunction((name) => document.querySelector(".intro h1")?.textContent === name, hash.slice(1));
        await page.locator(".sample").waitFor();
        const geometry = await page.evaluate(() => {
          const sample = document.querySelector(".sample");
          const bounds = sample.getBoundingClientRect();
          const builder = document.querySelector(".builder");
          const builderBounds = builder?.getBoundingClientRect();
          return { documentWidth: document.documentElement.scrollWidth, viewport: innerWidth, sampleLeft: bounds.left, sampleRight: bounds.right, sampleHeight: bounds.height, builderLeft: builderBounds?.left ?? 0, builderRight: builderBounds?.right ?? innerWidth };
        });
        if (geometry.documentWidth > width + 1 || geometry.sampleLeft < -1 || geometry.sampleRight > width + 1 || geometry.sampleHeight <= 0 || geometry.builderLeft < -1 || geometry.builderRight > width + 1) {
          failures.push({ component: hash, theme: dark ? "dark" : "light", width, ...geometry });
        }
        checked++;
      }
      console.log(width, dark ? "dark" : "light", components.length, "component pages checked");
    }
  }
  // Static guide pages are the search entry point for many users. Verify that
  // their API tables and code samples scroll inside their own containers.
  const raw = await (await page.request.get(base + "/sitemap.xml")).text();
  const paths = [...raw.matchAll(/<loc>https:\/\/velqora-docs\.pages\.dev([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.equal(paths.length, components.length + 3);
  for (const width of [320, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of paths.filter((path) => path !== "/")) {
      const response = await page.goto(base + path);
      assert.equal(response.status(), 200, path);
      const documentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
      if (documentWidth > width + 1) failures.push({ path, width, documentWidth });
      checked++;
    }
  }
  assert.deepEqual(failures, []);
  console.log(checked, "responsive Studio/theme and static guide checks passed");
} finally {
  await browser.close();
}
