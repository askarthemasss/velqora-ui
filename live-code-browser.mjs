// Checks production Studio customization, clipboard contents and strict AOT
// compilation of the exact generated standalone examples for every guide.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
const base = process.env.BASE || "http://localhost:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const dir = mkdtempSync(".live-code-check-");
const files = [];
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(base).origin,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const components = Object.keys(
    JSON.parse(readFileSync("docs/customization.json", "utf8")),
  );
  assert.equal(components.length, 40);
  const builder = page.locator("studio-customizer");
  const code = builder.getByLabel("Customized Angular markup");
  const stage = builder.locator(".builder-stage");
  const goto = async (name) => {
    await page.goto(base + "/#" + name);
    await page.waitForFunction(
      (n) => document.querySelector("h1")?.textContent === n,
      name,
    );
    await builder.locator(".builder-preview").waitFor();
    const expected =
      name === "TooltipDirective"
        ? "button"
        : "vq-" + name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
    // MultiSelect's capitalization tokenization is "multi-select", and
    // SnackBar leads to "snack-bar". All hosts, even closed notifications,
    // must be mounted in the actual configured preview.
    await stage.locator(expected).first().waitFor({ state: "attached" });
  };
  const capture = async (name) => {
    const markup = (await code.innerText()).trim();
    await builder
      .getByRole("button", { name: "Copy HTML", exact: true })
      .click();
    await page.waitForFunction(
      (expected) => navigator.clipboard.readText().then((v) => v === expected),
      markup,
    );
    await builder
      .getByRole("button", { name: "Copy standalone TS", exact: true })
      .click();
    await page.waitForFunction(() =>
      navigator.clipboard
        .readText()
        .then((v) => v.includes("export class Example")),
    );
    const ts = await page.evaluate(() => navigator.clipboard.readText());
    assert.ok(ts.includes("Vq" + name));
    const filename = "example-" + files.length + ".ts";
    writeFileSync(dir + "/" + filename, ts);
    files.push(filename);
    return markup;
  };
  for (const name of components) {
    await goto(name);
    const markup = await capture(name);
    assert.ok(
      markup.startsWith(name === "TooltipDirective" ? "<button" : "<vq-"),
      name + " missing markup",
    );
    if (["Input", "Number", "Time", "Select"].includes(name))
      assert.equal(await page.locator(".tabs button").count(), 5);
  }
  // A preview-originated model update must not leave Angular's input cache
  // stale when an editor restores the original value.
  await goto("Checkbox");
  const previewCheckbox = stage.locator("input[type=checkbox]");
  const editorCheckbox = builder.locator("#custom-checked");
  assert.equal(await previewCheckbox.isChecked(), true);
  await previewCheckbox.uncheck();
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('[checked]="false"'),
  );
  assert.equal(await editorCheckbox.isChecked(), false);
  await editorCheckbox.check();
  await page.waitForFunction(
    () =>
      document.querySelector(".builder-stage input[type=checkbox]").checked ===
      true,
  );
  await previewCheckbox.uncheck();
  await builder.getByRole("button", { name: "Reset customization" }).click();
  await page.waitForFunction(
    () =>
      document.querySelector(".builder-stage input[type=checkbox]")?.checked &&
      document
        .querySelector(".builder-code pre")
        .textContent.includes('[checked]="true"'),
  );
  assert.equal(await editorCheckbox.isChecked(), true);
  await goto("Input");
  const original = await code.innerText();
  assert.match(original, /label="Project name"/);
  // Values with HTML, Angular syntax, quotes and newline are not interpreted.
  const label =
    'Project "quote" & {{literal}} <b> apostrophe \' \\ newline\nsecond line';
  await builder.locator("#custom-label").fill(label);
  // HTML text inputs strip LF; use a JSON field for multiline strings below.
  const accepted = await builder.locator("#custom-label").inputValue();
  await page.waitForFunction(
    (text) =>
      document
        .querySelector(".builder-stage label")
        ?.textContent.includes(text),
    accepted,
  );
  assert.match(await code.innerText(), /\[label\]/);
  await builder.locator("#custom-density").selectOption("compact");
  await builder.locator("#custom-radius").fill("6px");
  await builder.locator("#custom-accentColor").fill("#ff6600");
  await builder
    .getByLabel("Add an input", { exact: true })
    .selectOption("disabled");
  await builder.locator("#custom-disabled").check();
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").disabled === true,
  );
  assert.match(await code.innerText(), /\[disabled\]="true"/);
  assert.match(await code.innerText(), /density="compact"/);
  assert.match(await code.innerText(), /radius="6px"/);
  assert.equal(
    await stage
      .locator("input")
      .evaluate((e) => getComputedStyle(e).borderRadius),
    "6px",
  );
  const reflected = await stage
    .locator("vq-input")
    .evaluate((e) =>
      getComputedStyle(e).getPropertyValue("--vq-accent").trim(),
    );
  assert.equal(reflected, "#ff6600");
  await capture("Input");
  await builder
    .getByRole("button", { name: "Use default for disabled" })
    .click();
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").disabled === false,
  );
  assert.doesNotMatch(await code.innerText(), /disabled/);
  await stage.locator("input").fill("New project");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('value="New project"'),
  );
  await capture("Input");
  await builder.locator("#custom-value").fill("Orbit");
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").value === "Orbit",
  );
  await goto("Select");
  const valid = JSON.stringify([
    { id: "x", label: 'Option "A" & {B}' },
    { id: "y", label: "Second" },
  ]);
  await builder.locator("#custom-options").fill(valid);
  await builder.locator("#custom-value").fill("x");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-stage")
      .textContent.includes('Option "A" & {B}'),
  );
  const good = await code.innerText();
  await builder.locator("#custom-options").fill('[{"bad":true}]');
  await builder.locator(".invalid").waitFor();
  assert.equal(await code.innerText(), good);
  for (const dark of [false, true]) {
    if (
      (await page
        .locator(".shell")
        .evaluate((e) => e.classList.contains("dark"))) !== dark
    )
      await page
        .getByRole("button", {
          name: dark ? "Dark mode" : "Light mode",
          exact: true,
        })
        .click();
    const ratio = await builder.locator(".invalid").evaluate((el) => {
      const rgb = (s) =>
        s
          .match(/[\d.]+/g)
          .slice(0, 3)
          .map(Number);
      const lum = ([r, g, b]) =>
        [r, g, b]
          .map((v) => v / 255)
          .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
          .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
      const fg = lum(rgb(getComputedStyle(el).color)),
        bg = lum(rgb(getComputedStyle(el.closest(".builder")).backgroundColor));
      return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05);
    });
    assert.ok(ratio >= 4.5, "Invalid JSON contrast " + ratio);
  }
  await builder.locator("#custom-options").fill(valid);
  await builder
    .getByLabel("Add an input", { exact: true })
    .selectOption("searchable");
  await builder.locator("#custom-searchable").check();
  await stage.locator(".vq-trigger").click();
  await stage.locator(".vq-option").filter({ hasText: "Second" }).click();
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('value="y"'),
  );
  await capture("Select");
  await goto("Number");
  await builder.locator("#custom-value").fill("0");
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").value === "0",
  );
  assert.match(await code.innerText(), /\[value\]="0"/);
  await builder
    .getByLabel("Add an input", { exact: true })
    .selectOption("step");
  await builder.locator("#custom-step").fill("0.5");
  await builder.locator("#custom-step").press("Tab");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('[step]="0.5"'),
  );
  await builder.locator("#custom-step").fill("any");
  await builder.locator("#custom-step").press("Tab");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('step="any"'),
  );
  await capture("Number");
  await goto("Button");
  await builder
    .getByLabel("Add an event binding (optional)")
    .selectOption("pressed");
  await stage.getByRole("button", { name: "Save changes" }).click();
  await builder
    .getByRole("status")
    .filter({ hasText: "Last event: pressed" })
    .waitFor();
  assert.match(await code.innerText(), /\(pressed\)="lastEvent = \$event"/);
  await capture("Button");
  await goto("Password");
  await stage.locator("input[type=password]").fill("not-for-copy");
  assert.doesNotMatch(await code.innerText(), /not-for-copy/);
  await capture("Password");
  await builder.getByRole("button", { name: "Reset customization" }).click();
  await page.waitForFunction(
    () =>
      document.querySelector(".builder-stage input[type=password]")?.value ===
      "",
  );
  await goto("TooltipDirective");
  await builder.locator("#custom-vqTooltip").fill("Custom tooltip");
  await stage.getByRole("button", { name: "Export" }).focus();
  await page
    .locator(".vq-tooltip-overlay")
    .filter({ hasText: "Custom tooltip" })
    .waitFor();
  await capture("TooltipDirective");
  await goto("MultiSelect");
  await builder.locator("#custom-value").fill('["dev","prod"]');
  assert.match(await code.innerText(), /\[value\]="\['dev', 'prod'\]"/);
  await capture("MultiSelect");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      const isDark = await page
        .locator(".shell")
        .evaluate((e) => e.classList.contains("dark"));
      if (dark !== isDark)
        await page
          .getByRole("button", {
            name: dark ? "Dark mode" : "Light mode",
            exact: true,
          })
          .click();
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        true,
        width + " overflow",
      );
      assert.ok(
        await builder
          .getByRole("button", { name: "Copy HTML", exact: true })
          .isVisible(),
      );
    }
  }
  assert.deepEqual(errors, []);
  writeFileSync(
    dir + "/tsconfig.json",
    JSON.stringify({
      extends: "../tsconfig.json",
      compilerOptions: { noEmit: true },
      files,
    }),
  );
  execFileSync("node_modules/.bin/ngc", ["-p", dir + "/tsconfig.json"], {
    stdio: "inherit",
  });
  console.log(
    components.length +
      " live customizers, " +
      files.length +
      " exact copied TS examples compiled with strict AOT; model/typed/escaped inputs, validation, clipboard, events, password privacy and responsive themes checked.",
  );
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
