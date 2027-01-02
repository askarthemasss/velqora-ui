import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import {assertComponentNames} from "./scripts/component-catalog.mjs";
import { readFileSync } from "node:fs";
import {transformSync} from "esbuild";
import ts from "typescript";
const expectedBindings=new Map();
const mainSource=ts.createSourceFile("main.ts",readFileSync("docs/main.ts","utf8"),ts.ScriptTarget.Latest,true);
function visit(node){if(ts.isObjectLiteralExpression(node)){const property=key=>node.properties.find(p=>ts.isPropertyAssignment(p)&&p.name&&p.name.text===key)?.initializer;const name=property("name"),examples=property("examples");if(name&&ts.isStringLiteral(name)&&examples&&ts.isArrayLiteralExpression(examples)){assert.ok([1,5].includes(examples.elements.length),name.text+" example modes");expectedBindings.set(name.text,examples.elements.length===5?5:0);}}ts.forEachChild(node,visit);}
visit(mainSource);
const {recipes}=await import("data:text/javascript;base64,"+Buffer.from(transformSync(readFileSync("docs/recipes.ts","utf8"),{loader:"ts",format:"esm"}).code).toString("base64"));
const browser = await chromium.launch({
  executablePath: process.env.CHROME || "/usr/bin/chromium",
  args: ["--no-sandbox"],
});
try {
  const p = await browser.newPage();
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("404"))
      errors.push(m.text());
  });
  await p.goto((process.env.BASE || "http://localhost:4173") + "/#Select");
  await p.waitForSelector(".sample");
  const packageVersion = JSON.parse(readFileSync("lib/package.json", "utf8")).version;
  const { publishedVersion } = JSON.parse(readFileSync("docs/release.json", "utf8"));
  const intro = await p.locator(".intro small").innerText();
  assert.ok(intro.includes(packageVersion));
  assert.ok(intro.includes(packageVersion === publishedVersion ? "published" : "candidate"));
  const install = await p.locator(".install:not(.candidate-install) code").innerText();
  assert.equal(install, "npm install velqora-ui@" + publishedVersion);
  if (packageVersion !== publishedVersion) {
    assert.ok((await p.locator(".candidate-install code").innerText()).endsWith("/velqora-ui-" + packageVersion + ".tgz"));
  }
  let total = 0, bindingViews=0;
  const names = await p
    .locator(".rail > a")
    .evaluateAll((a) => a.map((x) => x.hash));
  assertComponentNames(names.map(name=>name.slice(1)));
  await p.locator('.rail a[href="#Select"]').click();
  await p.locator(".recipes > nav button").last().click();
  await p.locator('.rail a[href="#Button"]').click();
  await p.waitForSelector(".sample vq-button");
  await p.waitForSelector(".demo vq-button");
  assert.equal(
    await p
      .locator(".recipes > nav button")
      .first()
      .getAttribute("aria-pressed"),
    "true",
  );
  await p.locator('.rail a[href="#Input"]').click();
  await p.locator(".sample input").evaluate((el) => {
    el.dispatchEvent(
      new CompositionEvent("compositionstart", { bubbles: true }),
    );
    el.value = "தமிழ்";
    el.dispatchEvent(
      new InputEvent("input", { bubbles: true, isComposing: true }),
    );
    el.dispatchEvent(
      new CompositionEvent("compositionend", { bubbles: true, data: el.value }),
    );
  });
  await p.waitForFunction(() =>
    document.querySelector(".sample output")?.textContent.includes("தமிழ்"),
  );
  for (const hash of names) {
    console.log("Testing studio", hash);
    await p.locator('.rail a[href="' + hash + '"]').click();
    await p.waitForFunction(
      (h) => document.querySelector("h1").textContent === h.slice(1),
      hash,
    );
    const advanced = p.locator("section.customization");
    assert.match(await advanced.locator("pre").nth(1).innerText(), /brand-control/);
    assert.match(await advanced.locator("pre").first().innerText(), /import .*?Component/);
    assert.match(await advanced.locator("pre").first().innerText(), /brand-control/, hash+" matching scoped class in example");
    assert.ok(await p.locator(".api-table tbody tr").count(), hash + " requires API table rows");
    assert.equal(await p.locator("main").evaluate(e=>e.textContent.includes("@defer")), false, hash + " duplicates loading guide");
    assert.ok(await p.locator(".parts code").count());
    const buttons = p.locator(".tabs button");
    assert.equal(await buttons.count(),expectedBindings.get(hash.slice(1)),hash+" expected complete binding views");
    if (hash === "#Progress" || hash === "#Meter") {
      const scale = p.locator(".sample .vq-scale");
      assert.equal(await scale.locator("header").evaluate(e => getComputedStyle(e).position), "static");
      assert.equal(await scale.evaluate(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())), false);
    }
    if(hash==="#Switch"){
      const box=await p.locator(".sample input").boundingBox();
      assert.ok(box.width < 80 && box.width > box.height*1.5);
    }
    if (hash === "#Slider") {
      const slider = p.locator(".sample input");
      await slider.press("ArrowRight");
      assert.equal(await slider.evaluate(e=>getComputedStyle(e).outlineStyle),"solid");
    }
    if (hash === "#Tooltip") {
      const help = p.locator(".sample .vq-help");
      await help.hover();
      await p.locator(".sample [role=tooltip]").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".sample [role=tooltip]").waitFor({state:"hidden"});
      await help.focus();
      await p.locator(".sample [role=tooltip]").waitFor();
      await help.press("Escape");
      await p.locator(".sample [role=tooltip]").waitFor({ state: "hidden" });
    }
    if (hash === "#Tabs") {
      await p.locator(".sample [role=tab]").first().press("ArrowRight");
      await p.waitForFunction(()=>document.querySelectorAll(".sample [role=tab]")[1]?.getAttribute("aria-selected")==="true");
      assert.equal(await p.locator(".sample [role=tab]").nth(1).evaluate(e=>e===document.activeElement),true);
    }
    if (hash === "#Stepper") {
      await p.locator(".sample .vq-primary").click();
      await p.waitForSelector(".sample li:nth-child(2) [aria-current=step]");
    }
    if (hash === "#SnackBar") {
      assert.equal(await p.locator(".sample [role=status]").textContent(),"");
      await p.locator(".sample > button").click();
      await p.locator(".sample .vq-snack button").first().click();
      await p.locator(".sample .vq-snack").waitFor({ state: "hidden" });
      assert.equal(await p.locator(".sample > button:focus").count(),1);
    }
    if (hash === "#Accordion") {
      const button = p.locator(".sample summary");
      await button.click();
      await p.waitForSelector(".sample details[open]");
      await button.click();
      await p.waitForSelector(".sample details:not([open])");
      await p.locator(".demo summary").click();
      await p.waitForSelector(".demo details:not([open])");
    }
    if (hash === "#Pagination") {
      await p.locator('.sample [aria-label="Last page"]').click();
      await p.waitForSelector('.sample [aria-label="Page 8"][aria-current]');
      await p.locator('.sample [aria-label="First page"]').click();
      await p.waitForSelector('.sample [aria-label="Page 1"][aria-current]');
    }
    if (hash === "#Table") {
      await p.locator('.sample [aria-label="Last page"]').click();
      await p.waitForFunction(
        () =>
          document.querySelector(".sample td").textContent.trim() === "Atlas",
      );
      await p.locator(".sample select").selectOption("5");
      await p.waitForFunction(
        () => document.querySelectorAll(".sample tbody tr").length === 2,
      );
    }
    if (["#Password", "#Search", "#Tel"].includes(hash)) {
      await p.locator(".sample .vq-label").click();
      assert(
        await p
          .locator(".sample input")
          .evaluate((e) => document.activeElement === e),
      );
    }
    if (hash === "#Tel") {
      const phone = p.locator(".sample input");
      await phone.fill("+91123");
      await phone.fill("+44123");
      assert.equal(await phone.inputValue(), "123");
      await p.waitForFunction(
        () => document.querySelector(".sample select").value === "+44",
      );
    }
    if (hash === "#Password") {
      const password = p.locator(".sample input");
      await password.fill("demo");
      await p.locator('.sample [aria-label="Show password"]').click();
      await p.waitForSelector(".sample input[type=text]");
      assert.equal(await password.inputValue(), "demo");
      await p.locator('.sample [aria-label="Hide password"]').click();
    }
    if (hash === "#Search") {
      await p.locator(".sample input").fill("query");
      await p.locator('.sample [aria-label="Clear search"]').click();
      await p.waitForFunction(
        () => document.querySelector(".sample input").value === "",
      );
    }
    if (hash === "#Tel") {
      await p.locator(".sample input").fill("01234");
      await p.locator(".sample select").selectOption("+65");
      await p.waitForFunction(() =>
        document.querySelector(".sample output").textContent.includes("+6501234"),
      );
    }
    if (hash === "#Textarea") {
      assert.equal(
        await p
          .locator(".sample textarea")
          .evaluate((e) => getComputedStyle(e).resize),
        "vertical",
      );
    }
    const choices = p.locator(".recipes > nav button");
    assert.equal(await choices.count(),recipes[hash.slice(1)].length,hash+" actual recipe count");
    for (let i = 0; i < (await choices.count()); i++) {
      total++;
      await choices.nth(i).click();
      await p.waitForSelector(
        ".recipes > nav button:nth-child(" + (i + 1) + ")[aria-pressed=true]",
      );
      await p.locator(".demo > *").first().waitFor({ state: "attached" });
    }
    if (hash === "#Input") {
      await p.locator(".recipes > nav").getByText("Warning and help", { exact: true }).click();
      const warning = p.locator(".demo .vq-warning");
      await warning.waitFor();
      assert.match(await warning.innerText(), /Review before publishing/);
      await p.locator(".demo .vq-field-help").focus();
      await p.locator(".vq-tooltip-overlay:visible").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".vq-tooltip-overlay:visible").waitFor({state:"hidden"});
    }
    if (hash === "#Radio") {
      const plain = p.locator(".sample .vq-radio-option");
      assert.equal(await plain.first().evaluate(el=>getComputedStyle(el).borderTopWidth), "0px");
      await p.locator(".recipes > nav").getByText("Optional boxed style", {exact:true}).click();
      await p.locator(".demo fieldset[data-radio-style=boxed]").waitFor();
      assert.equal(await p.locator(".demo .vq-radio-option").first().evaluate(el=>getComputedStyle(el).borderTopWidth), "1px");
    }
    if (hash === "#Checkbox" || hash === "#Switch") {
      const title = hash === "#Checkbox" ? "Optional label and mixed state" : "Optional label and accessible name";
      await p.locator(".recipes > nav").getByText(title, {exact:true}).click();
      const field = p.locator(".demo").getByRole(hash === "#Checkbox" ? "checkbox" : "switch", {name: hash === "#Checkbox" ? "Select all releases" : "Enable reminders"});
      await field.waitFor();
      if(hash === "#Checkbox") assert.equal(await field.evaluate(el=>el.indeterminate), true);
    }
    if (hash === "#MultiSelect") {
      await p.locator(".recipes > nav").getByText("Spaced selections and custom chips", {exact:true}).click();
      await p.locator(".demo .vq-trigger").click();
      const selected = p.locator(".demo .vq-option[aria-selected=true]");
      await selected.nth(1).waitFor();
      const first = await selected.nth(0).boundingBox(), second = await selected.nth(1).boundingBox();
      assert.ok(second.y - first.y - first.height >= 7, "selected options have visual separation");
      await p.keyboard.press("Escape");
      await p.locator(".demo .vq-panel").waitFor({state:"hidden"});
    }
    if (hash === "#Select" || hash === "#MultiSelect") {
      // Select the validation variant explicitly; more examples follow it.
      await p.locator(".recipes > nav").getByText("Validation message", {exact:true}).click();
      await p.waitForFunction(()=>!!document.querySelector(".demo .vq-trigger")?.getAttribute("aria-description"));
    }
    const interactionRecipe = ["#Select","#MultiSelect"].includes(hash) ? "Search and clear" : ["#Date","#Time"].includes(hash) ? "Bounds and increments" : null;
    if (interactionRecipe) {
      const named=p.locator(".recipes > nav").getByRole("button",{name:interactionRecipe,exact:true});
      await named.click();
      await p.waitForFunction(title=>Array.from(document.querySelectorAll(".recipes > nav button")).some(button=>button.textContent?.trim()===title&&button.getAttribute("aria-pressed")==="true"),interactionRecipe);
    } else await choices.first().click();
    if (hash === "#Select" || hash === "#MultiSelect") {
      const trigger = p.locator(".demo .vq-trigger"),
        q = p.locator(".demo input[type=search]");
      await trigger.click();
      await q.fill("singa");
      await q.press("Enter");
      await p.waitForFunction(() =>
        [
          ...document.querySelectorAll(".demo .vq-chip, .demo .vq-trigger"),
        ].some((el) => el.textContent.includes("Singapore")),
      );
      await p
        .locator(".demo")
        .getByRole("button", { name: "Clear", exact: true })
        .click();
      await p.waitForFunction(
        () =>
          !document.querySelector(".demo .vq-chip") &&
          !document
            .querySelector(".demo .vq-trigger")
            .textContent.includes("Singapore"),
      );
      if (!(await q.isVisible())) await trigger.click();
      await q.fill("Dubai");
      await q.press("Enter");
      assert(await p.locator(".demo .vq-option").first().isDisabled());
      await q.press("Escape");
      await q.waitFor({ state: "hidden" });
    }
    if (hash === "#Date") {
      const input = p.locator(".demo input");
      assert.equal(await input.getAttribute("type"), "text");
      assert.equal(await p.locator(".demo input[type=date]").count(), 0);
      await p.waitForFunction(()=>document.querySelector(".demo input")?.value==="2027-01-15");
      await p.locator(".demo .vq-suffix").click();
      await p.locator('.demo [data-date="2027-01-20"]').click();
      await p.waitForFunction(
        () => document.querySelector(".demo input").value === "2027-01-20",
      );
    }
    if (hash === "#Time") {
      const input = p.locator(".demo .vq-frame input");
      assert.equal(await input.getAttribute("type"), "text");
      assert.equal(await p.locator(".demo input[type=time]").count(), 0);
      // The recipe switch is asynchronous. The last wheel example starts at
      // 09:30; the named bounded example starts at 10:30. Wait for the actual
      // bounded recipe before capturing its committed value.
      await p.waitForFunction(() =>
        Array.from(document.querySelectorAll(".recipes > nav button")).some(button=>button.textContent?.trim()==="Bounds and increments"&&button.getAttribute("aria-pressed")==="true") &&
        document.querySelector(".demo .vq-frame input")?.value === "10:30",
      );
      const before = "10:30";
      await p.locator(".demo .vq-suffix").click();
      await p.waitForFunction((before) =>
        document.querySelector(".demo .vq-picker-preview")?.textContent.trim() === before,
        before,
      );
      const hour = p.locator('.demo select[aria-label="Hour"]');
      const minute = p.locator('.demo select[aria-label="Minute"]');
      assert.equal(await p.locator(".demo input[type=range]").count(), 0);
      assert.equal(await hour.getAttribute("size"), null);
      assert.equal(await minute.getAttribute("size"), null);
      await hour.selectOption("11");
      await minute.selectOption("15");
      await p.waitForFunction(() =>
        document.querySelector('.demo select[aria-label="Hour"]')?.value === "11" &&
        document.querySelector('.demo select[aria-label="Minute"]')?.value === "15" &&
        document.querySelector(".demo .vq-picker-preview")?.textContent.trim() === "11:15",
      );
      assert.equal(await hour.inputValue(), "11");
      assert.equal(await minute.inputValue(), "15");
      assert.equal(await input.inputValue(), before, "editing time must not commit before Apply");
      await p.locator(".demo").getByRole("button", {name:"Apply",exact:true}).click();
      await p.waitForFunction(
        () => document.querySelector(".demo .vq-frame input").value === "11:15",
      );

      // Exercise the actual two-way Signal binding as well as the static
      // recipe. Neither the committed input nor the model may change while
      // the default (one-minute-step) dropdowns are edited.
      await p.locator(".tabs").getByRole("button", {name:"Signal",exact:true}).click();
      await p.waitForFunction(() =>
        document.querySelector(".tabs button:first-child")?.getAttribute("aria-pressed") === "true" &&
        document.querySelector(".sample .vq-frame input")?.value === "09:30" &&
        document.querySelector(".sample > output")?.textContent.trim() === '"09:30"',
      );
      const sample = p.locator(".sample");
      const sampleInput = sample.locator(".vq-frame input");
      const sampleModel = sample.locator(":scope > output");
      const assertUncommitted = async () => {
        assert.equal(await sampleInput.inputValue(), "09:30");
        assert.equal((await sampleModel.innerText()).trim(), '"09:30"');
      };
      for (const action of ["Cancel", "Apply"]) {
        await sample.locator(".vq-suffix").click();
        await p.waitForFunction(() =>
          document.querySelector(".sample .vq-picker-preview")?.textContent.trim() === "09:30",
        );
        assert.equal(await sample.locator('input[type=range],input[type=time]').count(), 0);
        await sample.getByRole("combobox",{name:"Hour",exact:true}).selectOption("10");
        await sample.getByRole("combobox",{name:"Minute",exact:true}).selectOption("31");
        await p.waitForFunction(() =>
          document.querySelector(".sample .vq-picker-preview")?.textContent.trim() === "10:31",
        );
        await assertUncommitted();
        await sample.getByRole("button", {name:action,exact:true}).click();
        await sample.locator(".vq-picker-panel").waitFor({state:"hidden"});
        if (action === "Cancel") await assertUncommitted();
      }
      await p.waitForFunction(() =>
        document.querySelector(".sample .vq-frame input")?.value === "10:31" &&
        document.querySelector(".sample > output")?.textContent.trim() === '"10:31"',
      );
    }
    if (hash === "#Email") {
      await p.locator(".recipes > nav button").filter({hasText:"Invalid email and correction"}).click();
      const message = p.locator(".demo small[role=alert]");
      await message.waitFor();
      assert.match(await message.innerText(), /Enter a complete address/);
      await p.locator(".demo input").fill("team@example.com");
      await message.waitFor({state:"hidden"});
    }
    if (hash === "#Number") {
      await p.locator(".recipes > nav button").filter({hasText:"Out-of-range percentage"}).click();
      const message = p.locator(".demo small[role=alert]");
      await message.waitFor();
      assert.match(await message.innerText(), /must not exceed 100%/);
      await p.locator(".demo input").fill("99.75");
      await message.waitFor({state:"hidden"});
    }
    for (let j = 0; j < (await buttons.count()); j++) {
      bindingViews++;
      await buttons.nth(j).click({ noWaitAfter: true });
      await p.waitForSelector(
        ".tabs button:nth-child(" + (j + 1) + ")[aria-pressed=true]",
      );
      await p.waitForTimeout(25);
      const el = p
        .locator(
          ".sample input,.sample textarea,.sample select,.sample .vq-trigger,.sample [role=combobox],.sample [role=slider]",
        )
        .first();
      await el.waitFor();
      const out = p.locator(".sample output");
      if (hash === "#Input" && j === 3) {
        const toggle = p.locator(".sample").getByRole("button",{name:"Toggle sample server error"});
        await toggle.click();
        const alert = p.locator(".sample small[role=alert]");
        await alert.waitFor();
        assert.equal(await alert.innerText(), "This project name is already taken.");
        await toggle.click();
        await alert.waitFor({state:"hidden"});
      }
      if (hash === "#Mention") {
        await el.fill("Message "+j);await p.waitForFunction(j=>document.querySelector(".sample output")?.textContent.includes("Message "+j),j);
      }
      if (hash === "#TreeSelect") {
        await el.click();const docs=p.locator(".sample").getByRole("treeitem",{name:"Documentation",exact:true});
        const selected=await docs.getAttribute("aria-selected")==="true",target=selected?p.locator(".sample").getByRole("treeitem",{name:"Application",exact:true}):docs;
        await target.click();await p.waitForFunction(key=>document.querySelector(".sample output")?.textContent.includes(key),selected?"app":"docs");
      }
      if (hash === "#Autocomplete") {
        await el.fill("Special fruit "+j);
        await p.waitForFunction(j=>document.querySelector(".sample output")?.textContent.includes("Special fruit "+j), j);
      }
      if (hash === "#Input") {
        await el.fill("Case" + j);
        await p.waitForTimeout(80);
        console.log(j, await out.innerText(), errors);
        await p.waitForFunction(
          (j) =>
            document.querySelector(".sample output").textContent.includes("Case" + j),
          j,
        );
      }
      if (hash === "#Checkbox" || hash === "#Switch") {
        await el.press("Space");
        await p.waitForTimeout(50);
        assert.equal(await out.innerText(), String(await el.isChecked()));
      }
      if (hash === "#Select" || hash === "#MultiSelect") {
        await el.click();
        const option = p
          .locator(".sample .vq-option")
          .filter({ hasText: "Staging" });
        const removing =
          hash === "#MultiSelect" &&
          (await option.getAttribute("aria-selected")) === "true";
        await option.click();
        if (hash === "#MultiSelect") await p.keyboard.press("Escape");
        await p.locator(".sample dialog").waitFor({ state: "hidden" });
        await p.waitForFunction(
          (remove) =>
            document.querySelector(".sample output").textContent.includes("test") !==
            remove,
          removing,
        );
      }
      if (hash === "#CheckboxGroup") {
        await p.locator(".sample").getByRole("checkbox",{name:"Production",exact:true}).check();
        await p.waitForFunction(()=>document.querySelector(".sample output")?.textContent.includes("prod"));
      }
      if (hash === "#Segmented") {
        await p.locator(".sample input").nth(1).check();
        await p.waitForFunction(()=>document.querySelector(".sample output")?.textContent.includes("prod"));
      }
      if (hash === "#Chips") {
        await el.fill("Topic "+j);await el.press("Enter");
        await p.waitForFunction(n=>document.querySelector(".sample output")?.textContent.includes("Topic "+n),j);
      }
      if (hash === "#Rate") {
        const slider=p.locator(".sample [role=slider]");
        await slider.press("Home");await slider.press("ArrowUp");
        await p.waitForFunction(()=>document.querySelector(".sample output")?.textContent.trim()==="0.5");
        assert.equal(await slider.getAttribute("aria-valuenow"),"0.5");
      }
      if (hash === "#TreeSelect") {
        await el.click();const tree=p.locator(".sample vq-tree-select");const popup=tree.getByRole("dialog");
        await popup.getByRole("searchbox").fill("Assets");
        await popup.getByRole("treeitem",{name:"Assets",exact:true}).click();
        await p.waitForFunction(()=>document.querySelector(".sample output")?.textContent.includes("assets"));
        await popup.waitFor({state:"hidden"});
      }
      if (hash === "#Radio") {
        await p.locator(".sample input").last().check();
        await p.waitForTimeout(50);
        assert.match(await out.innerText(), /prod/);
      }
    }
    if (hash === "#Select") {
      await p.locator(".sample .vq-trigger").click();
      await p.locator(".sample .vq-empty").click();
      await p.waitForFunction(
        () => document.querySelector(".sample output").textContent.trim() === '""',
      );
    }
    if (hash === "#Table") {
      await p.locator(".sample").getByRole("button", { name: /Build/ }).click();
      await p.waitForSelector(".sample th[aria-sort=ascending]");
      await p.waitForFunction(() => document.querySelector(".sample td")?.textContent.trim() === "Atlas");
    }
    if (hash === "#Dialog") {
      await p.locator(".sample button").first().click();
      await p.locator(".sample dialog[open]").waitFor();
      await p.keyboard.press("Escape");
      await p.locator(".sample dialog").waitFor({ state: "hidden" });
    }
  }
  await p.setViewportSize({ width: 375, height: 800 });
  await p.goto((process.env.BASE || "http://localhost:4173") + "/#MultiSelect");
  await p.waitForSelector(".sample .vq-trigger");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.equal(total, Object.values(recipes).reduce((sum,items)=>sum+items.length,0), "All maintained enterprise recipes must render");
  assert.deepEqual(errors, []);
  console.log(
    names.length + " previews, " + total + " recipes, " + bindingViews + " field binding views, interaction and mobile checks passed",
  );
} finally {
  await browser.close();
}
