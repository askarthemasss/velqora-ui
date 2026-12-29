import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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
  await p.goto(process.env.BASE || "http://localhost:4173");
  await p.waitForSelector(".sample");
  const packageVersion = JSON.parse(readFileSync("lib/package.json", "utf8")).version;
  assert.match(await p.locator(".intro small").innerText(), new RegExp(packageVersion.replaceAll(".", "\\.") + " \\(candidate\\)"));
  const install = await p.locator(".install code").innerText();
  assert.ok(install.endsWith("/velqora-ui-" + packageVersion + ".tgz"));
  let total = 0;
  const names = await p
    .locator(".rail a")
    .evaluateAll((a) => a.map((x) => x.hash));
  assert.equal(names.length, 36);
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
    document.querySelector("output")?.textContent.includes("தமிழ்"),
  );
  for (const hash of names) {
    await p.locator('.rail a[href="' + hash + '"]').click();
    await p.waitForFunction(
      (h) => document.querySelector("h1").textContent === h.slice(1),
      hash,
    );
    assert.match(await p.locator(".hooks").innerText(), /vq-.*brand-control/);
    assert.ok(await p.locator(".parts code").count());
    const buttons = p.locator(".tabs button");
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
      await p.waitForSelector(
        ".sample [role=tab]:nth-child(2)[aria-selected=true]",
      );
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
        document.querySelector("output").textContent.includes("+6501234"),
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
    for (let i = 0; i < (await choices.count()); i++) {
      total++;
      await choices.nth(i).click();
      await p.waitForSelector(
        ".recipes > nav button:nth-child(" + (i + 1) + ")[aria-pressed=true]",
      );
      await p.locator(".demo > *").first().waitFor({ state: "attached" });
    }
    if (hash === "#Select" || hash === "#MultiSelect") {
      assert(
        await p.locator(".demo .vq-trigger").getAttribute("aria-description"),
      );
    }
    await choices.first().click();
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
      await p.locator(".demo .vq-suffix").click();
      await p.locator('.demo [aria-label="2027-01-20"]').click();
      await p.waitForFunction(
        () => document.querySelector(".demo input").value === "2027-01-20",
      );
    }
    if (hash === "#Time") {
      await p.locator(".demo .vq-suffix").click();
      await p.locator('.demo [aria-label="Hour 11"]').click();
      assert(await p.locator('.demo [aria-label="Minute 01"]').isDisabled());
      await p.locator('.demo [aria-label="Minute 15"]').click();
      await p.waitForFunction(
        () => document.querySelector(".demo input").value === "11:15",
      );
    }
    for (let j = 0; j < (await buttons.count()); j++) {
      await buttons.nth(j).click();
      await p.waitForSelector(
        ".tabs button:nth-child(" + (j + 1) + ")[aria-pressed=true]",
      );
      await p.waitForTimeout(25);
      const el = p
        .locator(
          ".sample input,.sample textarea,.sample select,.sample .vq-trigger",
        )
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
        await el.click();
        const option = p
          .locator(".sample .vq-option")
          .filter({ hasText: "Staging" });
        const removing =
          hash === "#MultiSelect" &&
          (await option.getAttribute("aria-pressed")) === "true";
        await option.click();
        if (hash === "#MultiSelect") await p.keyboard.press("Escape");
        await p.locator(".sample dialog").waitFor({ state: "hidden" });
        await p.waitForFunction(
          (remove) =>
            document.querySelector("output").textContent.includes("test") !==
            remove,
          removing,
        );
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
        () => document.querySelector("output").textContent.trim() === '""',
      );
    }
    if (hash === "#Table") {
      await p.locator(".sample").getByRole("button", { name: /Build/ }).click();
      await p.waitForSelector("th[aria-sort=ascending]");
      assert.equal(await p.locator("td").first().innerText(), "Atlas");
    }
    if (hash === "#Dialog") {
      await p.locator(".sample button").first().click();
      await p.keyboard.press("Escape");
      await p.locator(".sample dialog").waitFor({ state: "hidden" });
    }
  }
  // Read the rendered foreground and composited background, including tinted
  // surfaces, in both themes rather than testing raw source tokens alone.
  const contrast = async (locator, context) => {
    const ratio = await locator.evaluate(element => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 1;
      const ctx = canvas.getContext("2d");
      const rgb = value => {
        ctx.clearRect(0,0,1,1); ctx.fillStyle = value; ctx.fillRect(0,0,1,1);
        return [...ctx.getImageData(0,0,1,1).data];
      };
      const over = (fg,bg) => {
        const a = fg[3]/255;
        return [0,1,2].map(i=>fg[i]*a+bg[i]*(1-a)).concat(255);
      };
      const chain=[]; for (let node=element;node;node=node.parentElement) chain.unshift(node);
      let bg = [255,255,255,255];
      for (const node of chain) bg = over(rgb(getComputedStyle(node).backgroundColor),bg);
      const style=getComputedStyle(element); const fg=rgb(style.color);
      fg[3] *= Number(style.opacity);
      const rendered=over(fg,bg);
      const luminance = c => [0,1,2].map(i => c[i]/255).map(x=>x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4).reduce((a,x,i)=>a+x*[.2126,.7152,.0722][i],0);
      const l=[luminance(bg),luminance(rendered)].sort((a,b)=>b-a);
      return (l[0]+.05)/(l[1]+.05);
    });
    assert.ok(ratio >= 4.5, context + " had contrast " + ratio.toFixed(2));
  };
  let contrastChecks = 0;
  for (const dark of [false,true]) {
    if (await p.locator(".shell").evaluate(e=>e.classList.contains("dark")) !== dark) await p.getByRole("button",{name:dark?"Dark mode":"Light mode"}).click();
    for (const hash of names) {
      await p.locator('.rail a[href="' + hash + '"]').click();
      await p.waitForFunction(h=>document.querySelector("h1").textContent===h.slice(1),hash);
      const validation = p.locator(".recipes > nav button").filter({hasText:"Validation message"});
      if (await validation.count()) {
        await validation.click();
        await contrast(p.locator(".demo small[role=alert]").first(),hash+" validation "+dark);
        contrastChecks++;
      }
      if (hash === "#Badge") {
        const recipes = p.locator(".recipes > nav button");
        for(let i=0;i<await recipes.count();i++) {
          await recipes.nth(i).click();
          await contrast(p.locator(".demo vq-badge span"),"badge "+i+" "+dark);
          contrastChecks++;
        }
      }
      if (hash === "#Card") {
        assert.equal(await p.locator(".canvas h2.preview-heading").count(),1);
        const recipes=p.locator(".recipes > nav button");
        await recipes.first().click();
        await contrast(p.locator(".demo vq-card p"),"card subtitle "+dark);
        contrastChecks++;
      }
      if (hash === "#Alert") {
        const recipes=p.locator(".recipes > nav button");
        for(let i=0;i<await recipes.count();i++) {
          await recipes.nth(i).click();
          const alert=p.locator(".demo .vq-alert");
          assert.equal(await alert.evaluate(e=>e.tagName),"DIV");
          assert.match(await alert.getAttribute("role"),/^(status|alert)$/);
        }
      }
      if (hash === "#Select" || hash === "#MultiSelect") {
        await p.locator(".recipes > nav button").filter({hasText:"Default selection"}).click();
        await contrast(p.locator(".demo .vq-clear"),hash+" clear "+dark);
        contrastChecks++;
      }
      if (hash === "#Button") {
        const recipes=p.locator(".recipes > nav button");
        for(let i=0;i<await recipes.count();i++) {
          await recipes.nth(i).click();
          const buttons=p.locator(".demo button.outline:enabled,.demo button.soft:enabled,.demo button.quiet:enabled");
          for(let j=0;j<await buttons.count();j++){
            await contrast(buttons.nth(j),"button "+i+" "+dark);
            contrastChecks++;
          }
        }
      }
      if (hash === "#Tabs") {
        await contrast(p.locator(".sample [role=tab][aria-selected=true]"),"active tab "+dark);
        contrastChecks++;
      }
    }
  }
  assert.ok(contrastChecks>=50,"Expected validation and themed text coverage");
  console.log(contrastChecks+" light/dark text contrast checks passed");
  await p.setViewportSize({ width: 375, height: 800 });
  await p.goto((process.env.BASE || "http://localhost:4173") + "/#MultiSelect");
  await p.waitForSelector(".sample .vq-trigger");
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  assert.equal(total, 153);
  assert.deepEqual(errors, []);
  console.log(
    "36 previews, 153 recipes, 90 binding views, interaction and mobile checks passed",
  );
} finally {
  await browser.close();
}
