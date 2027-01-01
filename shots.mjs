// Capture genuine screenshots of a built documentation candidate. No CSS is
// modified for the screenshots and the candidate/published label stays visible.
import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
const base = process.env.BASE || 'http://127.0.0.1:4174';
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/chromium',
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 960 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const show = async name => {
    await page.goto(base + '/#' + name);
    await page.waitForFunction(expected => document.querySelector(".intro h1")?.textContent?.trim() === expected, name);
    await page.locator('.sample > *').first().waitFor();
  };
  const save = name => page.screenshot({ path: 'media/' + name + '.png', animations:'disabled' });
  await page.goto(base + '/');
  await page.locator('.home-hero').waitFor();
  await save('Home');
  await show('Select');
  await page.locator('studio-customizer .builder-stage .vq-trigger').waitFor();
  await page.locator('studio-customizer .builder-stage .vq-trigger').click();
  await page.locator('studio-customizer .builder-stage .vq-option').first().waitFor();
  await page.locator('studio-customizer .builder-stage .vq-option').filter({hasText:'Development'}).click();
  await page.locator('studio-customizer pre').filter({hasText:'value="dev"'}).waitFor();
  await page.locator('studio-customizer').scrollIntoViewIfNeeded();
  await save('studio');
  await page.locator('.recipes').screenshot({path:'media/Select.png',animations:'disabled'});
  await show('Input');
  await page.locator('.recipes > nav button').filter({hasText:'Warning and help'}).click();
  await page.locator('.demo .vq-warning').waitFor();
  await page.locator('.recipes').screenshot({path:'media/Input.png',animations:'disabled'});
  await show('Table');
  await page.getByRole('button',{name:'Dark mode'}).click();
  await page.locator('.shell.dark').waitFor();
  await page.locator('.recipes').screenshot({path:'media/Table.png',animations:'disabled'});
  await show('Time');
  await page.locator('studio-customizer').evaluate(el => { el.scrollIntoView({block:'start'}); window.scrollBy(0,-68); });
  await page.locator('studio-customizer .builder-stage .vq-suffix').click();
  await page.locator('studio-customizer .builder-stage select[aria-label="Hour"]').waitFor();
  await save('Time');
  await page.keyboard.press('Escape');
  await show('Number');
  await page.locator('.recipes > nav button').filter({hasText:'Out-of-range percentage'}).click();
  await page.locator('.demo small[role=alert]').waitFor();
  await page.locator('.recipes').screenshot({path:'media/Number.png',animations:'disabled'});
  await show('Email');
  await page.locator('.recipes > nav button').filter({hasText:'Invalid email and correction'}).click();
  await page.locator('.demo small[role=alert]').waitFor();
  await page.locator('.recipes').screenshot({path:'media/Email.png',animations:'disabled'});
  const emailBuilder=page.locator('studio-customizer');
  await emailBuilder.locator('#custom-value').fill('test');
  await emailBuilder.locator('.builder-stage .vq-error').waitFor();
  const help=emailBuilder.locator('.builder-stage .vq-field-help');
  await emailBuilder.evaluate(el=>{el.scrollIntoView({block:'start'});window.scrollBy(0,-68)});
  await help.focus();
  await page.locator('.vq-tooltip-overlay:visible').waitFor();
  assert.equal(await page.locator('.vq-tooltip-overlay:visible').count(),1);
  assert.equal(await emailBuilder.locator('.builder-stage .vq-error-icon,.builder-stage .vq-warning-icon,.builder-stage .vq-help-icon').count(),1);
  await save('EmailCustomizer');
  await help.press('Escape');
  await show('Autocomplete');
  const combobox = page.locator('.sample input[role=combobox]');
  await combobox.fill('a');
  await page.locator('.sample [role=option]').first().waitFor();
  await save('Autocomplete');
  await page.goto(base + '/release-notes/');
  await page.getByRole('heading',{name:'Release notes',exact:true}).waitFor();
  await save('ReleaseNotes');
  assert.deepEqual(errors,[]);
  console.log('Captured ten real homepage, studio and release-history screenshots.');
} finally {
  await browser.close();
}
