// Checks production Studio customization, clipboard contents and strict AOT
// compilation of the exact generated standalone examples for every guide.
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import {assertComponentNames} from "./scripts/component-catalog.mjs";
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { createServer } from "node:http";
import { resolve, extname, sep } from "node:path";
import { mkdirSync } from "node:fs";
const base = process.env.BASE || "http://localhost:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
const dir = mkdtempSync(".live-code-check-");
const files = [];
const copiedNames = [];
const invalidCopied = new Set();
let selectedTreeExample = -1;
const screenshotDir = process.env.SCREENSHOT_DIR;
if (screenshotDir) mkdirSync(screenshotDir, { recursive: true });
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(10000);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"], {
    origin: new URL(base).origin,
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if(m.type()==="error" && !m.text().startsWith("Failed to load resource:")) errors.push(m.text()); });
  const components = Object.keys(
    JSON.parse(readFileSync("docs/customization.json", "utf8")),
  );
  assertComponentNames(components);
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
  // Angular zoneless rendering may complete after Playwright click resolves.
  // Use the stable header toggle, then await both shell and its accessible
  // label before sampling contrast or moving to the next viewport.
  const setTheme = async (dark) => {
    const toggle = page.locator(".shell > header > button").last();
    await toggle.waitFor();
    await page.waitForFunction(() => {
      const shell=document.querySelector(".shell");
      const button=shell?.querySelector("header > button:last-child");
      return !!shell&&button?.textContent?.trim()===(shell.classList.contains("dark")?"Light mode":"Dark mode");
    });
    if (await page.locator(".shell").evaluate(e=>e.classList.contains("dark")) !== dark)
      await toggle.click();
    await page.waitForFunction(dark=>{
      const shell=document.querySelector(".shell");
      const button=shell?.querySelector("header > button:last-child");
      return shell?.classList.contains("dark")===dark&&button?.textContent?.trim()===(dark?"Light mode":"Dark mode");
    },dark);
  };
  const findInput = async (key) => {
    await builder.getByLabel("Find an input").fill(key);
    await builder.locator("#custom-" + key).waitFor();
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
    copiedNames.push(name);
    return markup;
  };
  async function verifyWorkflow(root) {
    const email = root.locator("vq-email input");
    const project = root.locator("vq-input input");
    await root.locator(".vq-error").waitFor({ state: "detached" });
    await root
      .getByRole("button", { name: "Submit account", exact: true })
      .click();
    await root.locator("vq-email .vq-error").waitFor();
    assert.equal(
      await email.evaluate((e) => document.activeElement === e),
      true,
    );
    await email.fill("taken@example.com");
    await root.locator("vq-email .vq-pending").waitFor();
    assert.equal(await email.getAttribute("aria-busy"), "true");
    await root
      .getByText("This email is unavailable.", { exact: true })
      .waitFor();
    await project.fill("reserved");
    await root
      .getByText("Choose a different project name.", { exact: true })
      .waitFor();
    await email.fill("free@example.com");
    await root.locator("vq-email .vq-pending").waitFor({ state: "detached" });
    await root.locator("vq-email .vq-error").waitFor({ state: "detached" });
    await root
      .getByRole("button", { name: "Submit account", exact: true })
      .click();
    assert.equal(
      await project.evaluate((e) => document.activeElement === e),
      true,
    );
    await project.fill("Orbit");
    await root
      .getByRole("button", { name: "Submit account", exact: true })
      .click();
    await root
      .getByText("Valid form. The demo does not send account data.", {
        exact: true,
      })
      .waitFor();
    const reset = root.getByRole("button", { name: "Reset form", exact: true });
    const verifyReset = async () => {
      await reset.click();
      // Angular's zoneless render may follow the click. Waiting for an absent
      // error alone is insufficient when the submitted form is already valid.
      // Wait for the actual reset state, not an arbitrary sleep.
      const form = root.locator("form").first();
      await form.page().waitForFunction(
        (node) =>
          node.isConnected &&
          node.querySelector("vq-email input")?.value === "" &&
          node.querySelector("vq-input input")?.value === "" &&
          node.querySelector(".outcome")?.textContent?.trim() === "" &&
          !node.querySelector(".vq-error, .vq-pending"),
        await form.elementHandle(),
      );
      assert.equal(await email.inputValue(), "");
      assert.equal(await project.inputValue(), "");
      assert.equal(await email.getAttribute("aria-busy"), null);
    };
    await verifyReset();
    // Reset must clear submission state, yet submit must still reveal required
    // errors again. Also reset while asynchronous validation is in flight.
    await root.getByRole("button", { name: "Submit account", exact: true }).click();
    await root.locator("vq-email .vq-error").waitFor();
    await email.fill("taken@example.com");
    await root.locator("vq-email .vq-pending").waitFor();
    await verifyReset();
    await root.getByRole("button", { name: "Submit account", exact: true }).click();
    await root.locator("vq-email .vq-error").waitFor();
    assert.equal(await email.inputValue(), "");
    await verifyReset();
  }
  for (const name of components) {
    await goto(name);
    const markup = await capture(name);
    assert.ok(
      markup.includes(name === "TooltipDirective" ? "<button" : "<vq-"+name.replace(/([a-z0-9])([A-Z])/g,"$1-$2").toLowerCase()),
      name + " missing markup",
    );
    if (["Input", "Number", "Time", "Select"].includes(name))
      assert.equal(await page.locator(".tabs button").count(), 5);
  }
  await goto("Upload");
  // Selection uses a real File and never embeds bytes in copied metadata.
  // Duplicate comparison after both an unrelated edit and descriptor edit
  // proves the current preview retains File identity instead of a JSON clone.
  await findInput("files");
  await builder.locator("#custom-files").fill("[]");
  await stage.locator(".vq-upload-row").waitFor({state:"detached"});
  const dropLocalFile=async()=>stage.locator(".vq-upload-drop").evaluate(e=>{
    const dataTransfer=new DataTransfer();dataTransfer.items.add(new File(["DO-NOT-COPY-SECRET-CONTENTS"],"local.txt",{type:"text/plain",lastModified:42}));
    e.dispatchEvent(new DragEvent("drop",{dataTransfer,bubbles:true,cancelable:true}));
  });
  await dropLocalFile();
  await stage.getByText("local.txt",{exact:true}).waitFor();
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes("local.txt"));
  const fileMeta=JSON.parse(await builder.locator("#custom-files").inputValue());
  assert.equal(fileMeta.length,1);
  assert.equal(fileMeta[0].name,"local.txt");
  assert.equal(Object.hasOwn(fileMeta[0],"file"),false);
  assert.doesNotMatch(await code.innerText(),/DO-NOT-COPY-SECRET-CONTENTS|lastModified/);
  await findInput("chooseLabel");await builder.locator("#custom-chooseLabel").fill("Attach documents");
  await stage.getByRole("button",{name:"Attach documents"}).waitFor();
  await findInput("files");
  fileMeta[0].status="uploading";fileMeta[0].progress=42;
  await builder.locator("#custom-files").fill(JSON.stringify(fileMeta));
  await stage.locator("progress[value='42']").waitFor();
  await dropLocalFile();
  await stage.getByText("This file is already selected.",{exact:false}).waitFor();
  assert.equal(await stage.locator(".vq-upload-row").count(),1);
  assert.match(await capture("Upload"),/local.txt/);
  // A File-shaped JSON object is not a File and must not be accepted.
  await builder.locator("#custom-files").fill(JSON.stringify([{...fileMeta[0],file:{name:"spoofed"}}]));
  await builder.getByRole("alert").filter({hasText:"Enter valid JSON"}).waitFor();
  assert.equal(await stage.locator(".vq-upload-row").count(),1);
  await stage.getByRole("button",{name:"Remove local.txt"}).click();
  await stage.locator(".vq-upload-row").waitFor({state:"detached"});
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes('[files]="[]"'));
  await goto("Transfer");
  await builder.getByLabel("Add an event binding (optional)").selectOption("moved");
  const sourcePane=stage.locator("fieldset").first();
  await sourcePane.getByRole("checkbox",{name:"Alpha Project owner"}).check();
  await stage.getByRole("button",{name:"Move selected to target"}).click();
  await builder.getByRole("status").filter({hasText:"Last event: moved"}).waitFor();
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes("targetKeys")&&document.querySelector(".builder-code pre")?.textContent.includes("d"));
  assert.equal(await stage.locator("fieldset").last().getByRole("checkbox",{name:"Alpha Project owner"}).count(),1);
  assert.match(await capture("Transfer"),/\(moved\)=/);

  await goto("GridItem");
  const child = stage.locator("vq-grid > vq-grid-item");
  await child.waitFor();
  assert.equal(await child.innerText(),"Projected child content");
  assert.match(await code.innerText(), /<vq-grid \[columns\]="12">/);
  await findInput("responsive");
  await builder.locator("#custom-responsive").fill(JSON.stringify({xs:3,md:3}));
  await page.waitForFunction(() => document.querySelector(".builder-stage vq-grid-item")?.style.getPropertyValue("--vq-grid-span-xs")==="3");
  // Invalid responsive keys must preserve the last good component and code.
  await builder.locator("#custom-responsive").fill('{"unknown":6}');
  await builder.getByRole("alert").waitFor();
  assert.equal(await child.evaluate(e=>e.style.getPropertyValue("--vq-grid-span-xs")),"3");
  await builder.locator("#custom-responsive").fill(JSON.stringify({xs:6,md:6}));
  await page.waitForFunction(()=>document.querySelector(".builder-stage vq-grid-item")?.style.getPropertyValue("--vq-grid-span-xs")==="6");
  assert.match(await capture("GridItem"), /<vq-grid-item[\s\S]*responsive/);
  await builder.getByRole("button",{name:"Reset customization"}).click();
  await page.waitForFunction(()=>document.querySelectorAll(".builder-stage vq-grid > vq-grid-item").length===1);
  await goto("Grid");
  await findInput("rowHeight");
  await builder.locator("#custom-rowHeight").fill("60");
  await builder.locator("#custom-rowHeight").press("Tab");
  await page.waitForFunction(()=>document.querySelector(".builder-stage vq-grid")?.style.getPropertyValue("--vq-grid-row-height")==="60px");
  assert.match(await capture("Grid"),/\[rowHeight\]="60"/);
  await builder.locator("#custom-rowHeight").fill("auto");
  await builder.locator("#custom-rowHeight").press("Tab");
  await page.waitForFunction(()=>document.querySelector(".builder-stage vq-grid")?.style.getPropertyValue("--vq-grid-row-height")==="auto");
  await goto("Toolbar");
  await builder.getByLabel("Add an event binding (optional)").selectOption("activated");
  const commands=stage.getByRole("toolbar");
  const undo=commands.getByRole("button",{name:"Undo"});
  await undo.focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(await commands.getByRole("button",{name:"Bold"}).evaluate(e=>document.activeElement===e),true);
  await page.keyboard.press("Enter");
  await builder.getByRole("status").filter({hasText:"Last event: activated"}).waitFor();
  assert.match(await capture("Toolbar"),/\(activated\)=/);
  await goto("PageHeader");
  await findInput("headingLevel");
  await builder.locator("#custom-headingLevel").fill("3");
  await stage.getByRole("heading",{level:3,name:"Deployment"}).waitFor();
  await builder.getByLabel("Add an event binding (optional)").selectOption("back");
  await stage.getByRole("button",{name:"Go back"}).click();
  await builder.getByRole("status").filter({hasText:"Last event: back"}).waitFor();
  assert.match(await capture("PageHeader"),/\[headingLevel\]="3"/);
  await goto("Layout");
  await findInput("breakpoint");
  await builder.locator("#custom-breakpoint").fill("1600");
  await stage.getByRole("button",{name:"Show sidebar"}).waitFor();
  await stage.getByRole("button",{name:"Show sidebar"}).click();
  await stage.getByRole("complementary",{name:"Sidebar"}).waitFor();
  assert.match(await code.innerText(),/\[compactSidebarOpen\]="true"/);
  await stage.getByRole("button",{name:"Hide sidebar"}).click();
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes('[compactSidebarOpen]="false"'));
  await stage.getByRole("button",{name:"Show sidebar"}).waitFor();
  assert.match(await capture("Layout"),/\[compactSidebarOpen\]="false"/);
  await goto("TreeSelect");
  await findInput("multiple");
  await builder.locator("#custom-multiple").check();
  const treeSelect=stage.locator("vq-tree-select");
  await treeSelect.locator(".vq-trigger").click();
  await treeSelect.getByRole("searchbox").fill("Assets");
  await treeSelect.getByRole("treeitem",{name:"Assets",exact:true}).click();
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes("assets")&&document.querySelector(".builder-stage .vq-summary")?.textContent.includes("Assets"));
  selectedTreeExample=files.length;
  const treeMarkup=await capture("TreeSelect");
  assert.match(treeMarkup,/\[multiple\]="true"/);assert.match(treeMarkup,/\[value\]="\['app', 'assets'\]"/);
  await goto("Calendar");
  const calendar=stage.locator("vq-calendar");
  const day=(key)=>calendar.locator('[data-key="'+key+'"]');
  await findInput("selectionMode");
  await builder.locator("#custom-selectionMode").selectOption("range");
  await findInput("range");
  const rangeEditor=builder.locator("#custom-range");
  await rangeEditor.fill('{"start":"2024-02-12","end":"2024-02-14"}');
  await day("2024-02-13").locator("..").waitFor();
  await page.waitForFunction(()=>document.querySelector('.builder-stage [data-key="2024-02-13"]')?.getAttribute('data-selected')==='true');
  await rangeEditor.fill('{"start":"2024-02-30","end":""}');
  await builder.getByText("Enter valid JSON matching the sample structure. Preview keeps the last valid value.",{exact:true}).waitFor();
  assert.equal(await day("2024-02-13").getAttribute("data-selected"),"true");
  await rangeEditor.fill('{"start":"2024-02-12","end":"2024-02-14"}');
  await day("2024-02-20").click();
  await day("2024-02-17").click();
  await page.waitForFunction(()=>document.querySelector('.builder-stage [data-key="2024-02-18"]')?.getAttribute('data-selected')==='true');
  const rangeMarkup=await capture("Calendar");
  assert.match(rangeMarkup,/selectionMode="range"/);
  assert.match(rangeMarkup,/2024-02-17/);assert.match(rangeMarkup,/2024-02-20/);
  await goto("Menu");
  await builder.getByLabel("Add an event binding (optional)").selectOption("action");
  await stage.getByRole("button",{name:"Project actions"}).click();
  await stage.getByRole("menuitem",{name:"Archive"}).click();
  await builder.getByRole("status").filter({hasText:"Last event: action"}).waitFor();
  assert.match(await capture("Menu"),/\(action\)=/);
  await goto("Drawer");
  await builder.getByLabel("Add an event binding (optional)").selectOption("opened");
  await stage.getByRole("button",{name:"View details"}).click();
  await stage.getByRole("dialog",{name:"Project details"}).waitFor();
  await page.keyboard.press("Escape");await stage.locator("dialog").waitFor({state:"hidden"});
  assert.match(await capture("Drawer"),/\(opened\)=/);
  await goto("Popover");
  await findInput("position");
  await builder.locator("#custom-position").selectOption("left");
  await builder.getByLabel("Add an event binding (optional)").selectOption("dismissed");
  await stage.getByRole("button",{name:"Project details",exact:true}).click();
  await stage.getByRole("dialog",{name:"Deployment"}).waitFor();
  await page.keyboard.press("Escape");
  await stage.getByRole("dialog",{name:"Deployment"}).waitFor({state:"detached"});
  await builder.getByRole("status").filter({hasText:"Last event: dismissed"}).waitFor();
  assert.match(await capture("Popover"),/position="left"/);
  await goto("Popconfirm");
  await builder.getByLabel("Add an event binding (optional)").selectOption("confirmed");
  await stage.getByRole("button",{name:"Delete draft",exact:true}).click();
  const confirmation=stage.getByRole("dialog",{name:"Delete draft?"});
  await confirmation.getByRole("button",{name:"Confirm",exact:true}).click();
  await confirmation.waitFor({state:"detached"});
  await builder.getByRole("status").filter({hasText:"Last event: confirmed"}).waitFor();
  assert.match(await capture("Popconfirm"),/\(confirmed\)=/);
  await goto("BottomSheet");
  await builder.getByLabel("Add an event binding (optional)").selectOption("opened");
  await stage.getByRole("button",{name:"Share report",exact:true}).click();
  await stage.getByRole("dialog",{name:"Share report"}).waitFor();
  await page.keyboard.press("Escape");await stage.locator("dialog").waitFor({state:"hidden"});
  await builder.getByRole("status").filter({hasText:"Last event: opened"}).waitFor();
  assert.match(await capture("BottomSheet"),/\(opened\)=/);
  await goto("Dialog");
  await builder.getByLabel("Add an event binding (optional)").selectOption("closed");
  await findInput("visible");
  await builder.locator("#custom-visible").check();
  await stage.getByRole("dialog",{name:"Release notes"}).waitFor();
  await page.keyboard.press("Escape");await stage.locator("dialog").waitFor({state:"hidden"});
  await builder.getByRole("status").filter({hasText:"Last event: closed"}).waitFor();
  assert.match(await capture("Dialog"),/\[visible\]="false"/);
  await goto("Chips");
  await findInput("maxTags");
  await builder.locator("#custom-maxTags").fill("1");
  await builder.locator("#custom-maxTags").press("Tab");
  await stage.locator("input").fill("TypeScript");await stage.locator("input").press("Enter");
  assert.equal(await stage.getByRole("alert").innerText(),"The tag limit has been reached.");
  assert.match(await capture("Chips"),/\[maxTags\]="1"/);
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
  // Every field has a real invalid example and a reset to its actual valid
  // default; both exact copied templates are compiled with all other examples.
  const fieldNames = [
    "Input",
    "Select",
    "MultiSelect",
    "ValueSelect",
    "ValueMultiSelect",
    "Radio",
    "Switch",
    "Checkbox",
    "CheckboxGroup",
    "Textarea",
    "Number",
    "Slider",
    "Date",
    "Time",
    "Color",
    "Password",
    "Email",
    "Search",
    "Tel",
    "Url",
    "Month",
    "Autocomplete",
    "Segmented",
    "Chips",
    "Rate",
    "RangeSlider", "DateRange", "TimeRange", "Otp", "SelectionList", "MultiToggle", "Mention", "Cascader", "TreeSelect", "FormField",
  ];
  for (const name of fieldNames) {
    await goto(name);
    await builder.getByRole("button", { name: "Try invalid example" }).click();
    const error = stage.locator("[role=alert]").first();
    await error.waitFor();
    assert.ok((await error.innerText()).trim(), name + " real error");
    assert.ok(
      await stage.locator("[aria-invalid=true]").count(),
      name + " semantic error",
    );
    const errorId = await error.getAttribute("id");
    assert.ok(errorId, name + " feedback has a unique ID");
    const invalidControl = stage.locator("[aria-invalid=true]").first();
    assert.ok(
      (await invalidControl.getAttribute("aria-describedby"))
        ?.split(/\s+/)
        .includes(errorId),
      name + " invalid control describes its actual error",
    );
    invalidCopied.add(files.length);
    assert.match(await capture(name), /validationMode="always"/);
    // Correct the real field, never just dismiss an artificial error flag.
    // Choice controls are operated using their own triggers/options.
    if (["Select","MultiSelect","ValueSelect","ValueMultiSelect"].includes(name)) {
      await stage.locator(".vq-trigger").click();
      await stage
        .locator(".vq-option")
        .filter({ hasText: name.startsWith("Value")?"Alpha":"Development" })
        .click();
      if (name === "MultiSelect"||name==="ValueMultiSelect")
        await stage.locator(".vq-trigger").press("Escape");
    } else if (name === "Radio" || name === "Segmented") {
      await stage.locator("input[type=radio]").first().check();
    } else if (name === "Rate") {
      await stage.getByRole("slider").press("ArrowUp");
    } else if (name === "Chips") {
      const input=stage.locator("input");await input.fill("Angular");await input.press("Enter");
    } else if (["CheckboxGroup","SelectionList","MultiToggle"].includes(name)) {
      await stage.getByRole("checkbox",{name:/^Development(?: Development environment)?$/}).check();
    } else if(name==="RangeSlider"){
      await stage.getByRole("slider").first().press("Home");
    } else if(name==="DateRange"||name==="TimeRange"){
      const values=name==="DateRange"?["2026-12-29","2026-12-31"]:["08:00","17:00"];
      const editors=stage.getByRole("textbox");await editors.nth(0).fill(values[0]);await editors.nth(0).press("Tab");await editors.nth(1).fill(values[1]);await editors.nth(1).press("Tab");
    } else if(name==="Otp"){
      await stage.locator("input").fill("123456");
    } else if(name==="Mention"){
      await stage.locator("textarea").fill("Hello");
    } else if(name==="Cascader"){
      await stage.getByRole("combobox").click();await stage.getByRole("option",{name:/Asia/}).click();await stage.getByRole("option",{name:/India/}).click();
    } else if(name==="TreeSelect"){
      await stage.getByRole("combobox").click();await stage.getByRole("treeitem",{name:"Documentation",exact:true}).click();
    } else if(name==="FormField"){
      await stage.locator("input").fill("Project");
    } else if (name === "Switch" || name === "Checkbox") {
      await stage.locator("input[type=checkbox]").check();
    } else {
      const values = {
        Input: "Orbit",
        Textarea: "Release ready",
        Number: "8",
        Slider: "90",
        Date: "2026-12-29",
        Time: "09:30",
        Color: "#aabbcc",
        Password: "sample-password",
        Email: "name@example.com",
        Search: "Orbit",
        Tel: "9876543210",
        Url: "https://example.com",
        Month: "2026-12",
        Autocomplete: "Apple",
      };
      const selector =
        name === "Textarea"
          ? "textarea"
          : name === "Tel"
            ? "input[type=tel]"
            : "input";
      await stage.locator(selector).first().fill(values[name]);
    }
    await error.waitFor({ state: "detached" });
    assert.equal(
      await stage.locator("[aria-invalid=true]").count(),
      0,
      name + " correction clears invalid state",
    );
    if (name === "Password")
      assert.doesNotMatch(await code.innerText(), /sample-password/);
    await builder
      .getByRole("button", { name: "Valid example", exact: true })
      .click();
    await stage.locator("[role=alert]").waitFor({ state: "detached" });
  }
  await goto("Email");
  const email = stage.locator("input[type=email]");
  await builder.locator("#custom-value").fill("test");
  await stage.locator(".vq-error").waitFor();
  assert.equal(await email.inputValue(),"test");
  assert.doesNotMatch(await code.innerText(), /validationMode=/);
  assert.match(await code.innerText(), /value="test"/);
  await capture("Email");
  await builder.locator("#custom-value").fill("team@example.com");
  await stage.locator(".vq-error").waitFor({state:"detached"});
  await email.fill("test");
  await stage.locator(".vq-error").waitFor();
  assert.equal(await email.evaluate((e) => document.activeElement === e), true);
  assert.match(await stage.locator(".vq-error").innerText(), /valid email/i);
  assert.match(await code.innerText(), /value="test"/);
  assert.doesNotMatch(await code.innerText(), /validationMode=/);
  if (screenshotDir) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page
      .locator(".builder-head")
      .evaluate((e) => window.scrollBy(0, e.getBoundingClientRect().top - 80));
    await page.screenshot({
      path: screenshotDir + "/email-invalid-desktop.png",
    });
  }
  const help = stage.locator(".vq-field-help");
  await help.hover();
  await page
    .locator(".vq-tooltip-overlay:visible")
    .filter({ hasText: "Use an address like team@example.com." })
    .waitFor();
  const frameBox = await stage.locator(".vq-frame").boundingBox();
  const inputBox = await email.boundingBox();
  const helpBox = await help.boundingBox();
  assert.ok(helpBox.x >= inputBox.x + inputBox.width - 1 && helpBox.x + helpBox.width <= frameBox.x + frameBox.width && helpBox.y >= frameBox.y - 1 && helpBox.y + helpBox.height <= frameBox.y + frameBox.height + 1, "Help and error icons are inside the trailing field edge");
  assert.equal(await stage.locator(".vq-frame .vq-error-icon[aria-hidden=true]").count(),1);
  await help.focus();
  await help.press("Escape");
  await page
    .locator(".vq-tooltip-overlay:visible")
    .waitFor({ state: "hidden" });
  const touchContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  try {
    const mobile = await touchContext.newPage();
    await mobile.goto(base + "/#Email");
    const mobileBuilder = mobile.locator("studio-customizer");
    const mobileStage = mobileBuilder.locator(".builder-stage");
    await mobileStage.locator("input[type=email]").fill("test");
    await mobileStage.locator(".vq-error").waitFor();
    await mobileStage.locator(".vq-field-help").tap();
    await mobile
      .locator(".vq-tooltip-overlay:visible")
      .filter({ hasText: "Use an address like team@example.com." })
      .waitFor();
    if (screenshotDir) {
      await mobile.screenshot({
        path: screenshotDir + "/email-help-mobile.png",
      });
    }
    await mobileStage.locator("input[type=email]").tap();
    await mobileStage.locator("input[type=email]").fill("name@example.com");
    await mobileStage.locator(".vq-error").waitFor({ state: "detached" });
    assert.equal(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  } finally {
    await touchContext.close();
  }
  await email.fill("name@example.com");
  await stage.locator(".vq-error").waitFor({ state: "detached" });
  await builder
    .getByRole("button", { name: "Validation", exact: true })
    .click();
  await builder
    .locator("#custom-validationMessages-email")
    .fill("Enter a company email.");
  await email.fill("test");
  await stage.getByText("Enter a company email.").waitFor();
  assert.match(await capture("Email"), /Enter a company email/);
  await builder.getByRole("button", { name: "Reset customization" }).click();
  await stage.locator(".vq-error").waitFor({ state: "detached" });
  // Exercise the real standalone form, then copy its exact source for the
  // same independent AOT mount used by every customizer example.
  await goto("Email");
  const workflow = page.getByRole("region", {
    name: "Real form validation workflow",
  });
  await verifyWorkflow(workflow);
  await workflow
    .getByRole("button", { name: "Copy complete form TS", exact: true })
    .click();
  const exactCode = await workflow
    .getByLabel("Complete form TypeScript")
    .textContent();
  await page.waitForFunction(
    (value) =>
      navigator.clipboard.readText().then((copied) => copied === value),
    exactCode,
  );
  const completeSource = await page.evaluate(() =>
    navigator.clipboard.readText(),
  );
  assert.equal(completeSource, readFileSync("docs/form-workflow.ts", "utf8"));
  const workflowName = "example-" + files.length + ".ts";
  writeFileSync(dir + "/" + workflowName, completeSource);
  files.push(workflowName);
  copiedNames.push("FormWorkflow");
  // Externally managed pending state is also editable and copyable.
  await findInput("pending");
  await builder.locator("#custom-pending").check();
  await builder.locator("#custom-pendingText").fill("Checking local policy…");
  await stage.getByText("Checking local policy…", { exact: true }).waitFor();
  assert.match(await code.innerText(), /\[pending\]="true"/);
  assert.match(await capture("Email"), /pendingText="Checking local policy…"/);
  await builder.getByRole("button", { name: "Reset customization" }).click();
  await findInput("validationMode");
  await builder.locator("#custom-validationMode").selectOption("submit");
  await stage.locator("input[type=email]").fill("test");
  await stage.locator(".vq-error").waitFor({ state: "detached" });
  await findInput("submitted");
  await builder.locator("#custom-submitted").check();
  await stage.locator(".vq-error").waitFor();
  assert.match(await capture("Email"), /\[submitted\]="true"/);
  await goto("Input");
  const original = await code.innerText();
  assert.match(original, /label="Project name"/);
  // Values with HTML, Angular syntax, quotes and newline are not interpreted.
  const label =
    'Project "quote" & {{literal}} <b> apostrophe \' \\ newline\nsecond line';
  await findInput("label");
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
  await findInput("density");
  await builder.locator("#custom-density").selectOption("compact");
  await findInput("radius");
  await builder.locator("#custom-radius").fill("6px");
  await findInput("accentColor");
  await builder.locator("#custom-accentColor").fill("#ff6600");
  await findInput("disabled");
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
      .evaluate((e) => getComputedStyle(e.closest(".vq-frame") || e).borderRadius),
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
  await findInput("label");
  await builder.getByRole("button", { name: "Use default for label" }).click();
  await page.waitForFunction(
    () =>
      document.querySelector("#custom-label")?.value === "" &&
      !document
        .querySelector(".builder-code pre")
        ?.textContent.includes("label="),
  );
  assert.equal(await builder.locator("#custom-label").inputValue(), "");
  assert.doesNotMatch(await code.innerText(), /label=/);
  await builder.locator("#custom-label").fill("Project name");
  await stage.locator("input").fill("New project");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('value="New project"'),
  );
  await capture("Input");
  await findInput("value");
  await builder.locator("#custom-value").fill("Orbit");
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").value === "Orbit",
  );
  await goto("Select");
  const valid = JSON.stringify([
    { id: "x", label: 'Option "A" & {B}' },
    { id: "y", label: "Second" },
  ]);
  await findInput("options");
  await builder.locator("#custom-options").fill(valid);
  await findInput("value");
  await builder.locator("#custom-value").fill("x");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-stage")
      .textContent.includes('Option "A" & {B}'),
  );
  const good = await code.innerText();
  await findInput("options");
  await builder.locator("#custom-options").fill('[{"bad":true}]');
  await builder.locator(".invalid").waitFor();
  assert.equal(await code.innerText(), good);
  for (const dark of [false, true]) {
    await setTheme(dark);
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
  await findInput("options");
  await builder.locator("#custom-options").fill(valid);
  await findInput("searchable");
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
  await findInput("value");
  await builder.locator("#custom-value").fill("0");
  await page.waitForFunction(
    () => document.querySelector(".builder-stage input").value === "0",
  );
  assert.match(await code.innerText(), /\[value\]="0"/);
  await findInput("step");
  await builder.locator("#custom-step").fill("0.5");
  await builder.locator("#custom-step").press("Tab");
  await page.waitForFunction(() =>
    document
      .querySelector(".builder-code pre")
      .textContent.includes('[step]="0.5"'),
  );
  await findInput("step");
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
  await builder.getByLabel("Add an event binding (optional)").selectOption("valueChange");
  await stage.locator("input[type=password]").fill("not-for-copy");
  await builder.getByRole("status").filter({hasText:"Last event: valueChange"}).waitFor();
  assert.doesNotMatch(await code.innerText(), /not-for-copy/);
  await capture("Password");
  await builder.getByRole("button", { name: "Reset customization" }).click();
  await page.waitForFunction(
    () =>
      document.querySelector(".builder-stage input[type=password]")?.value ===
      "",
  );
  await goto("TooltipDirective");
  await findInput("vqTooltip");
  await builder.locator("#custom-vqTooltip").fill("Custom tooltip");
  await stage.getByRole("button", { name: "Export" }).focus();
  await page
    .locator(".vq-tooltip-overlay")
    .filter({ hasText: "Custom tooltip" })
    .waitFor();
  await capture("TooltipDirective");
  await goto("MultiSelect");
  await findInput("value");
  await builder.locator("#custom-value").fill('["dev","prod"]');
  await page.waitForFunction(()=>document.querySelector(".builder-code pre")?.textContent.includes("[value]=\"['dev', 'prod']\""));
  assert.match(await code.innerText(), /\[value\]="\['dev', 'prod'\]"/);
  await capture("MultiSelect");
  for (const width of [320, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const dark of [false, true]) {
      await setTheme(dark);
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
  // Bootstrap a second, standalone Angular consumer with the exact copied
  // component source files. No Studio runtime, metadata or fixture inputs used.
  writeFileSync(
    dir + "/main.ts",
    `import { Component } from '@angular/core';
import { NgComponentOutlet } from '@angular/common';
import { bootstrapApplication } from '@angular/platform-browser';
` +
      files
        .map(
          (file, i) =>
            `import { Example as Example${i} } from './${file.replace(".ts", "")}';`,
        )
        .join("\n") +
      `\n@Component({ selector:'app-root', imports:[NgComponentOutlet], template:'<ng-container *ngComponentOutlet="example" />' })
class TestApp { example = [${files.map((_, i) => "Example" + i).join(",")}][Number(location.hash.slice(1))] ?? Example0; }
bootstrapApplication(TestApp).catch(e=>console.error(e));`,
  );
  writeFileSync(
    dir + "/index.html",
    '<!doctype html><html><head><meta charset="utf-8"><base href="/"></head><body><app-root></app-root></body></html>',
  );
  writeFileSync(
    dir + "/consumer-tsconfig.json",
    JSON.stringify({
      extends: "../tsconfig.json",
      files: ["main.ts"],
      compilerOptions: { noEmit: false },
    }),
  );
  const build = resolve(dir, "consumer-build");
  execFileSync(
    "node_modules/.bin/ng",
    [
      "build",
      "docs",
      "--browser=" + dir + "/main.ts",
      "--ts-config=" + dir + "/consumer-tsconfig.json",
      "--index=" + dir + "/index.html",
      "--output-path=" + build,
    ],
    { stdio: "inherit" },
  );
  const mountRoot = resolve(build, "browser");
  const server = createServer((request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;
    const path = resolve(
      mountRoot,
      "." + (pathname === "/" ? "/index.html" : pathname),
    );
    if (!path.startsWith(mountRoot + sep)) {
      response.writeHead(404).end();
      return;
    }
    try {
      const content = readFileSync(path);
      response.writeHead(200, {
        "Content-Type":
          {
            ".html": "text/html",
            ".js": "text/javascript",
            ".css": "text/css",
          }[extname(path)] ?? "application/octet-stream",
      });
      response.end(content);
    } catch {
      response.writeHead(404).end();
    }
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  try {
    const consumer = await browser.newPage();
    consumer.on("pageerror", (e) => errors.push(e.message));
    consumer.on("console", (m) => { if(m.type()==="error" && !m.text().startsWith("Failed to load resource:")) errors.push(m.text()); });
    for (let i = 0; i < files.length; i++) {
      await consumer.goto(
        "http://127.0.0.1:" +
          server.address().port +
          "/?example=" +
          i +
          "#" +
          i,
      );
      const name = copiedNames[i];
      const expected =
        name === "TooltipDirective"
          ? "button"
          : name === "FormWorkflow"
            ? "vq-email"
            : "vq-" + name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
      await consumer
        .locator("app-example " + expected)
        .first()
        .waitFor({ state: "attached" });
      if(invalidCopied.has(i)){
        const error=consumer.locator("app-example [role=alert]").first();await error.waitFor();assert.ok((await error.innerText()).trim(),name+" copied invalid message");
        assert.ok(await consumer.locator("app-example [aria-invalid=true]").count(),name+" copied invalid semantics");
      }
      if(name==="Upload" && i===copiedNames.lastIndexOf("Upload")){
        const root=consumer.locator("app-example");
        await root.getByText("local.txt",{exact:true}).waitFor();
        assert.equal(await root.locator("progress[value='42']").count(),1);
        // Standalone code is a metadata example, with no automatic request.
        // Independently selecting a new file must still create a real row.
        await root.locator("input[type=file]").setInputFiles({name:"second.txt",mimeType:"text/plain",buffer:Buffer.from("test")});
        await root.getByText("second.txt",{exact:true}).waitFor();
      }
      if(name==="Transfer" && i===copiedNames.lastIndexOf("Transfer")){
        await consumer.locator("app-example fieldset").last().getByRole("checkbox",{name:"Alpha Project owner"}).waitFor();
      }

      if (name === "GridItem") {
        const grid=consumer.locator("app-example vq-grid > vq-grid-item");
        assert.equal(await grid.count(),1,"Copied GridItem must retain its grid parent");
        assert.equal(await grid.innerText(),"Projected child content");
      }
      if (name === "FormWorkflow")
        await verifyWorkflow(consumer.locator("app-example"));
      if(name==="TreeSelect" && i===selectedTreeExample){
        const field=consumer.locator("app-example vq-tree-select");
        await field.locator(".vq-summary").getByText("Application, Assets",{exact:true}).waitFor();
        await field.locator(".vq-trigger").click();
        await field.getByRole("searchbox").fill("Assets");
        const row=field.getByRole("treeitem",{name:"Assets",exact:true});
        assert.equal(await row.getAttribute("aria-selected"),"true");
        await row.click();await consumer.keyboard.press("Escape");
        await field.locator(".vq-summary").getByText("Application",{exact:true}).waitFor();
      }
      if(name==="Calendar" && i===copiedNames.lastIndexOf("Calendar")){
        const root=consumer.locator("app-example vq-calendar");
        await root.locator('[data-key="2024-02-18"][data-selected=true]').waitFor();
        assert.equal(await root.locator('[data-key="2024-02-17"]').getAttribute("data-selected"),"true");
        assert.equal(await root.locator('[data-key="2024-02-20"]').getAttribute("data-selected"),"true");
        await root.locator('[data-key="2024-02-22"]').click();
        await root.locator('[data-key="2024-02-24"]').click();
        await root.locator('[data-key="2024-02-23"][data-selected=true]').waitFor();
      }
      if(name==="Menu" && i===copiedNames.indexOf("Menu")){
        const trigger=consumer.locator("app-example").getByRole("button",{name:"Project actions"});
        await trigger.click();await consumer.getByRole("menuitem",{name:"Archive"}).click();
        await consumer.locator("[role=menu]").waitFor({state:"detached"});assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
      }
      if(name==="Drawer" && i===copiedNames.indexOf("Drawer")){
        const trigger=consumer.locator("app-example").getByRole("button",{name:"View details"});
        await trigger.click();await consumer.getByRole("dialog",{name:"Project details"}).waitFor();
        await consumer.keyboard.press("Escape");await consumer.locator("dialog").waitFor({state:"hidden"});
        assert.equal(await trigger.evaluate(e=>e===document.activeElement),true);
      }
      if(name==="CheckboxGroup" && i===copiedNames.indexOf("CheckboxGroup")){
        const group=consumer.locator("app-example vq-checkbox-group"),master=group.getByRole("checkbox",{name:"Select all",exact:true});
        assert.equal(await master.evaluate(e=>e.indeterminate),true);
        await master.check();assert.equal(await group.getByRole("checkbox",{name:"Production",exact:true}).isChecked(),true);
        assert.equal(await group.getByRole("checkbox",{name:"Restricted",exact:true}).isDisabled(),true);
      }
      if(name==="Segmented" && i===copiedNames.indexOf("Segmented")){
        await consumer.locator("app-example").getByRole("radio",{name:"Production"}).check();
        assert.equal(await consumer.locator("app-example").getByRole("radio",{name:"Production"}).isChecked(),true);
      }
      if(name==="Chips" && i===copiedNames.indexOf("Chips")){
        const input=consumer.locator("app-example input");await input.fill("TypeScript");await input.press("Enter");
        await consumer.getByRole("button",{name:"Remove tag TypeScript"}).waitFor();
      }
      if (name === "Email" && i === copiedNames.indexOf("Email")) {
        const input = consumer.locator("app-example input[type=email]");
        await input.fill("test");
        await consumer.locator("app-example .vq-error").waitFor();
        assert.match(
          await consumer.locator("app-example .vq-error").innerText(),
          /valid email/i,
        );
        assert.equal(
          await input.evaluate((e) => document.activeElement === e),
          true,
        );
        const help = consumer.locator("app-example .vq-field-help");
        await help.focus();
        await consumer
          .locator(".vq-tooltip-overlay:visible")
          .filter({ hasText: "Use an address like team@example.com." })
          .waitFor();
        await help.press("Escape");
        await consumer
          .locator(".vq-tooltip-overlay:visible")
          .waitFor({ state: "hidden" });
        await input.fill("name@example.com");
        await consumer
          .locator("app-example .vq-error")
          .waitFor({ state: "detached" });
      }
    }
    await consumer.close();
    assert.deepEqual(errors, []);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  console.log(
    components.length +
      " live customizers, " +
      files.length +
      " exact copied TS examples compiled with strict AOT and mounted in independent Angular consumer; model/typed/escaped inputs, validation, clipboard, events, password privacy and responsive themes checked.",
  );
} finally {
  await browser.close();
  rmSync(dir, { recursive: true, force: true });
}
