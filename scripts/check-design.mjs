import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless: true });
const page = await browser.newPage({ reducedMotion: 'reduce' });
const errors = [];
page.on('pageerror', error => errors.push(error.message));
page.on('response', response => { if(response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
try {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({width, height: 900});
    await page.goto('http://127.0.0.1:4182/design');
    await page.getByRole('heading', {level:1, name:'Good design',exact:true}).waitFor();
    await page.getByRole('img', {name:'Welcome to CultreBoat',exact:true}).waitFor({state:'detached'});
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator('#design-title').locator('..').innerText(),'Good design');
    assert.equal(await page.getByRole('navigation',{name:'Primary'}).getByRole('link',{name:'Design',exact:true}).getAttribute('aria-current'),'location');
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Overflow at ${width}`);
    assert.equal(await page.locator('article').count(),8);
    for(const image of await page.locator('main img:visible').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(image => image.decode());
      assert.ok(await image.evaluate(image => image.naturalWidth > 0));
    }
    for (const [name, count] of [['Brand identity',1],['Packaging',1],['Editorial',2],['Campaigns',2],['Digital',1],['Social',1],['All design',8]]) {
      const button=page.getByRole('button',{name,exact:true});
      await button.focus();
      await page.keyboard.press('Enter');
      assert.equal(await button.getAttribute('aria-pressed'),'true');
      assert.equal(await page.locator('article').count(), count);
      assert.match(await page.getByRole('status').innerText(),new RegExp(`^${count} concept`));
    }
    await page.evaluate(() => scrollTo(0,0));
    if([390,1440].includes(width)) await page.screenshot({path:`D:/CultreBoat/design-${width}.png`,fullPage:true});
  }
  assert.equal(await page.getByRole('link',{name:'Explore the design edit'}).count(),0);
  assert.equal(await page.getByRole('link',{name:'Start a design conversation'}).count(),0);
  assert.equal(await page.locator('#closing-title').count(),0);
  assert.equal(await page.getByText('From a first thought to the final detail',{exact:true}).count(),0);
  assert.equal(await page.locator('main footer').count(),1);
  await page.goto('http://127.0.0.1:4182/design');
  await page.getByRole('heading',{level:1}).waitFor();
  await page.getByRole('img',{name:'Welcome to CultreBoat',exact:true}).waitFor({state:'detached'});
  const gallery=page.getByRole('region',{name:'Brand identity gallery'});
  const track=gallery.locator('[class*="logoTrack"]');
  assert.equal(await gallery.getByRole('img').count(),14);
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await gallery.scrollIntoViewIfNeeded();
  await page.mouse.move(0,0);
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationPlayState),'running');
  const before=await track.evaluate(el=>el.getBoundingClientRect().left);
  await page.waitForTimeout(350);
  const after=await track.evaluate(el=>el.getBoundingClientRect().left);
  assert.ok(after < before-3,'Logo strip must scroll to the left');
  assert.equal(await gallery.getByRole('button').count(),0);
  assert.equal(await gallery.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
  await page.mouse.move(0,0);
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.locator('[class*="logoViewport"]').hover();
  assert.equal(await track.evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  await page.mouse.move(0,0);
  await gallery.screenshot({path:'D:/CultreBoat/design-logo-motion.png'});
  assert.equal(await page.getByText('Give your brand',{exact:false}).count(),0);
  for(const path of ['/','/about','/pr','/social']) {
    await page.goto(`http://127.0.0.1:4182${path}`);
    await page.locator('h1').waitFor();
  }
  assert.deepEqual(errors,[]);
  console.log('Passed: 4 viewports, images and filters, removed closing section, compact footer, 14 logos, marquee motion, hover pause, reduced motion, no pause button and no strip background.');
} finally { await browser.close(); }
