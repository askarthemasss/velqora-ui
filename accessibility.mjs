import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import {assertComponentNames} from "./scripts/component-catalog.mjs";
const browser = await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/chromium",args:["--no-sandbox"]});
try {
  const p=await browser.newPage();
  p.setDefaultTimeout(15000);
  const errors=[];
  p.on("pageerror",e=>errors.push(e.message));
  await p.goto((process.env.BASE||"http://localhost:4173")+"/#Select");
  await p.waitForSelector(".sample");
  const names=await p.locator(".rail > a").evaluateAll(a=>a.map(x=>x.hash));
  assertComponentNames(names.map(name=>name.slice(1)));
  // Read the rendered foreground and composited background, including tinted
  // surfaces, in both themes rather than testing raw source tokens alone.
  const contrast = async (locator, context) => {
    // Recipe switches replace the live preview on Angular's next render.
    // Wait for that render and any short color transition before sampling pixels.
    await p.evaluate(() => new Promise(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await locator.waitFor({state:"visible"});
    await locator.evaluate(async element => {
      await Promise.all(element.getAnimations().map(animation =>
        animation.finished.catch(() => {})));
    });
    const ratio = await locator.evaluate(element => {
      if (!element.isConnected || !getComputedStyle(element).color) throw new Error("Contrast sample is not rendered");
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
          const badge=p.locator(".demo vq-badge");
          const mode=await badge.getAttribute("data-mode");
          if(mode==="dot"){
            await badge.locator(".vq-badge-count").waitFor();
            assert.ok(await badge.getByRole("button").getAttribute("aria-describedby"),"status dot describes its focused anchor");
          }else{
            await contrast(badge.locator(mode==="count"?".vq-badge-count":".vq-badge-anchor"),"badge "+i+" "+dark);
            contrastChecks++;
          }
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
          // Count only the requested recipe's rendered controls. A disabled or
          // solid-only recipe can legitimately have zero sampled variants.
          await p.waitForFunction(index=>document.querySelectorAll('.recipes > nav button')[index]?.getAttribute('aria-pressed')==='true',i);
          await p.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
          const buttons=p.locator(".demo button.outline:enabled,.demo button.soft:enabled,.demo button.quiet:enabled");
          for(let j=0;j<await buttons.count();j++){
            await contrast(buttons.nth(j),"button "+i+" "+dark);
            contrastChecks++;
          }
        }
      }
      if (hash === "#Segmented") {
        await contrast(p.locator(".sample .vq-segment:has(input:checked)"),"selected segment "+dark);
        await contrast(p.locator(".sample .vq-segment:has(input:not(:checked):not(:disabled))").first(),"unselected segment "+dark);
        contrastChecks+=2;
      }
      if (hash === "#Chips") {
        await contrast(p.locator(".sample .vq-tag").first(),"tag text "+dark);
        contrastChecks++;
      }
      if (hash === "#Menu") {
        await p.locator(".sample .vq-menu-trigger").click();
        await contrast(p.locator(".sample [role=menuitem]:enabled").first(),"menu command "+dark);
        await p.keyboard.press("Escape");
        contrastChecks++;
      }
      if (hash === "#TreeSelect") {
        await p.locator(".recipes > nav button").getByText("Required selection and correction",{exact:true}).click();
        await contrast(p.locator(".demo [role=alert]"),"tree select validation "+dark);
        await contrast(p.locator(".demo .vq-feedback-icon"),"tree select inline error "+dark);
        await p.locator(".recipes > nav button").getByText("Multiple independent choices",{exact:true}).click();
        await p.locator(".demo .vq-trigger").click();
        await contrast(p.locator(".demo [role=treeitem][aria-selected=true]").first(),"tree select chosen item "+dark);
        await p.keyboard.press("Escape");contrastChecks+=3;
      }
      if (hash === "#Calendar") {
        await p.locator(".recipes > nav button").getByText("Range selection",{exact:true}).click();
        await contrast(p.locator(".demo [data-key='2024-02-12']"),"calendar range endpoint "+dark);
        await contrast(p.locator(".demo [data-key='2024-02-13']"),"calendar range interior "+dark);
        contrastChecks+=2;
      }
      if (hash === "#Tabs") {
        await contrast(p.locator(".sample [role=tab][aria-selected=true]"),"active tab "+dark);
        contrastChecks++;
      }
    }
  }
  assert.ok(contrastChecks>=50,"Expected validation and themed text coverage");
  console.log(contrastChecks+" light/dark text contrast checks passed");
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
