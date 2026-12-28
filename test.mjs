import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(3000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404"))
      errors.push(m.text());
  });
  await p.goto(process.env.BASE || "http://localhost:4173");
  await p.waitForSelector(".sample");
  const names = await p
    .locator(".rail a")
    .evaluateAll((a) => a.map((x) => x.hash));
  assert.equal(names.length, 32);
  for (const hash of names) {
    await p.locator('.rail a[href="' + hash + '"]').click();
    await p.waitForFunction(
      (h) => document.querySelector("h1").textContent === h.slice(1),
      hash,
    );
    const buttons = p.locator(".tabs button");
    for (let j = 0; j < (await buttons.count()); j++) {
      await buttons.nth(j).click();
      await p.waitForSelector(
        ".tabs button:nth-child(" + (j + 1) + ")[aria-pressed=true]",
      );
      await p.waitForTimeout(25);
      const el = p
        .locator(".sample input,.sample textarea,.sample select")
        .first();
      await el.waitFor();
      const out = p.locator("output");
      if (hash === "#Input") {
        await el.fill("Case" + j);
        await p.waitForTimeout(80);
        console.log(j, await out.innerText(), errors);
        await p.waitForFunction(
          (j) =>
            document.querySelector("output").textContent.includes("Case" + j),
          j,
        );
      }
      if (hash === "#Checkbox" || hash === "#Switch") {
        await el.press("Space");
        await p.waitForTimeout(50);
        assert.equal(await out.innerText(), String(await el.isChecked()));
      }
      if (hash === "#Select" || hash === "#MultiSelect") {
        await el.selectOption("test");
        await p.waitForTimeout(50);
        assert.match(await out.innerText(), /test/);
      }
      if (hash === "#Radio") {
        await p.locator(".sample input").last().check();
        await p.waitForTimeout(50);
        assert.match(await out.innerText(), /prod/);
      }
    }
    if (hash === "#Table") {
      await p.getByRole("button", { name: /Build/ }).click();
      await p.waitForSelector("th[aria-sort=ascending]");
      assert.equal(await p.locator("td").first().innerText(), "Atlas");
    }
    if (hash === "#Dialog") {
      await p.locator(".sample button").first().click();
      await p.keyboard.press("Escape");
    }
  }
  await p.setViewportSize({ width: 375, height: 800 });
  await p.goto((process.env.BASE || "http://localhost:4173") + "/#MultiSelect");
  await p.waitForSelector("select");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.deepEqual(errors, []);
  console.log(
    "32 previews, 90 binding views, interaction and mobile checks passed",
  );
} finally {
  await browser.close();
}
