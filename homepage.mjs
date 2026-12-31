import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const base = process.env.BASE || "http://localhost:4173";
const { version } = JSON.parse(readFileSync("lib/package.json", "utf8"));
const { publishedVersion } = JSON.parse(readFileSync("docs/release.json", "utf8"));
const resources = {
  "Component studio": "#Select",
  "Component guides": "/components/",
  "Release notes": "/release-notes/",
  "Loading and performance": "/components/#performance",
  "npm package": "https://www.npmjs.com/package/velqora-ui",
  "GitHub repository": "https://github.com/askarthemasss/velqora-ui",
  "Security policy": "https://github.com/askarthemasss/velqora-ui/blob/main/SECURITY.md",
  Contributing: "https://github.com/askarthemasss/velqora-ui/blob/main/CONTRIBUTING.md",
};
const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/chromium", args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], { origin: new URL(base).origin });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto(base);
  const home = page.locator("main.home");
  await home.waitFor();
  assert.match(await home.locator("h1").innerText(), /Velqora UI/);
  assert.equal(await home.locator(".home-setup article").first().locator("code").innerText(), "npm install velqora-ui@" + publishedVersion);
  assert.match(await home.locator(".home-setup article").last().locator("h3").innerText(), new RegExp(version.replaceAll(".", "\\.")));
  if (version !== publishedVersion) {
    assert.match(await home.locator(".candidate-install code").innerText(), /\.tgz$/);
    assert.match(await home.locator(".home-setup article").last().innerText(), /unreleased/i);
  }
  await home.getByRole("button", { name: "Copy install", exact: true }).click();
  await page.getByRole("status").filter({ hasText: "Copied" }).waitFor();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), "npm install velqora-ui@" + publishedVersion);
  if (version !== publishedVersion) {
    const command = await home.locator(".candidate-install code").innerText();
    await home.getByRole("button", { name: "Copy candidate install", exact: true }).click();
    await page.waitForFunction(text => navigator.clipboard.readText().then(value => value === text), command);
  }
  for (const [name, href] of Object.entries(resources)) {
    const card = home.locator(".home-resource").filter({ has: page.locator("strong", { hasText: name }) });
    assert.equal(await card.count(), 1, name);
    assert.equal(await card.getAttribute("href"), href, name);
  }
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      if (await page.locator(".shell").evaluate(el => el.classList.contains("dark")) !== dark) {
        await page.getByRole("button", { name: dark ? "Dark mode" : "Light mode", exact: true }).click();
        await page.waitForFunction(d => document.querySelector(".shell").classList.contains("dark") === d, dark);
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, width + " overflows");
      assert.equal(await home.locator(".home-resource").count(), Object.keys(resources).length);
      assert.ok(await home.locator(".home-resource").last().isVisible(), width + " last card hidden");
    }
  }
  await page.setViewportSize({ width: 320, height: 800 });
  const menu = page.getByRole("button", { name: "Menu" });
  await menu.click();
  await page.waitForFunction(() => document.querySelector('button[aria-label=Menu]').getAttribute('aria-expanded') === 'true');
  for (const name of ["Guides", "Releases"]) {
    assert.ok(await page.locator(".rail-resources").getByRole("link", { name, exact: true }).isVisible(), name + " missing in mobile navigation");
  }
  await page.locator('.rail a[href="#Date"]').click();
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Date");
  assert.equal(await menu.getAttribute("aria-expanded"), "false");
  assert.equal(await page.locator(".intro a").count(), 1);
  assert.match(await page.locator(".intro a").innerText(), /Read component guide/);
  assert.equal(await page.locator(".intro a").getAttribute("href"), "/components/date/");
  for (const width of [1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const href of ["/components/", "/release-notes/"]) {
      assert.equal(await page.locator(`.header-links a[href="${href}"]:visible, .rail-resources a[href="${href}"]:visible`).count(), 1,
        width + " must expose exactly one global documentation link to " + href);
    }
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await page.getByRole("link", { name: "Velqora UI home" }).click();
  await home.waitFor();
  await home.getByRole("link", { name: "Explore components" }).click();
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Select");
  await page.goBack();
  await home.waitFor();
  await home.locator(".home-resource").filter({ hasText: "Release notes" }).click();
  await page.waitForURL("**/release-notes/");
  assert.equal(await page.locator("h1").innerText(), "Release notes");
  const history=JSON.parse(readFileSync("docs/release-history.json","utf8"));
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const colorScheme of ["light", "dark"]) {
      await page.emulateMedia({ colorScheme });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, width + " release notes overflow");
      assert.equal(await page.locator(".release-card").count(), history.length);
      assert.equal(await page.locator(".release-index a").count(), history.length);
      assert.ok(await page.locator(".release-index").isVisible(), width + " release index hidden");
      assert.ok(await page.locator(".release-card").last().isVisible(), width + " last release hidden");
      assert.equal(await page.locator(".release-hero dd").first().innerText().then(t=>t.split("\n")[0]), "v"+publishedVersion);
    }
  }
  await page.setViewportSize({ width: 320, height: 800 });
  await page.locator(".release-index a").last().click();
  await page.waitForURL("**/release-notes/#v"+history.at(-1).version);
  assert.equal(await page.locator(".release-card:target").getAttribute("id"), "v"+history.at(-1).version);
  await page.emulateMedia({ colorScheme: "light" });
  await page.getByRole("link", { name: "Velqora Home" }).click();
  await home.waitFor();
  await home.locator(".home-resource").filter({ hasText: "Component guides" }).click();
  await page.waitForURL("**/components/");
  assert.equal(await page.locator("h1").innerText(), "Angular component guides");
  await page.getByRole("link", { name: "Select", exact: true }).click();
  await page.waitForURL("**/components/select/");
  await page.getByRole("link", { name: "Try Select in the interactive studio" }).click();
  await page.waitForFunction(() => document.querySelector("h1")?.textContent === "Select");
  assert.deepEqual(errors, []);
  console.log("Homepage: resource links, mobile/global navigation, 24 homepage/release theme and viewport checks, release timeline links and static guide routes passed.");
} finally {
  await browser.close();
}
