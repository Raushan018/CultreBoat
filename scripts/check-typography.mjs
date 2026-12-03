import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const page = await browser.newPage({reducedMotion:'reduce'});
const errors=[];
page.on('pageerror',error=>errors.push(error.message));
const paths=['/','/design','/pr','/social','/about','/contact','/work','/services','/work/aftershift','/work/soft-form','/work/table-theory','/work/still-hours','/unknown'];
try {
  for(const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:900});
    for(const path of paths) {
      await page.goto(`http://127.0.0.1:4182${path}`);
      await page.locator('h1').waitFor({state:'attached'});
      await page.getByRole('img',{name:'Welcome to CultreBoat',exact:true}).waitFor({state:'detached'});
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${path} viewport overflow at ${width}`);
      const headings = await page.locator('main h1,main h2').evaluateAll(headings=>headings.map(el=>({text:el.textContent,font:getComputedStyle(el).fontFamily,weight:getComputedStyle(el).fontWeight,casing:getComputedStyle(el).textTransform,width:el.clientWidth,contentWidth:el.scrollWidth})));
      for(const heading of headings) {
        assert.match(heading.font,/Barlow Condensed/,`${path}: ${heading.text}`);
        assert.equal(heading.weight,'700');
        assert.equal(heading.casing,'uppercase');
        if(heading.width>1) assert.ok(heading.contentWidth<=heading.width+2,`${path} clipped heading at ${width}: ${heading.text} (${heading.contentWidth}/${heading.width})`);
      }
      for(const accent of await page.locator('main h1 em,main h2 em').all()) {
        const style=await accent.evaluate(el=>({font:getComputedStyle(el).fontFamily,style:getComputedStyle(el).fontStyle,casing:getComputedStyle(el).textTransform}));
        assert.match(style.font,/Georgia/);
        assert.equal(style.style,'italic');
        assert.equal(style.casing,'none');
      }
      assert.ok(await page.evaluate(()=>document.fonts.check('700 16px "Barlow Condensed"')));
      if([390,1440].includes(width)&&['/design','/pr','/about','/contact','/social'].includes(path)) await page.screenshot({path:`D:/CultreBoat/type-${path.slice(1)}-${width}.png`});
    }
  }
  await page.goto('http://127.0.0.1:4182/social');
  await page.getByRole('img',{name:'Welcome to CultreBoat',exact:true}).waitFor({state:'detached'});
  await page.locator('button[aria-label="View 52 North Studio dummy project"]').filter({visible:true}).nth(1).click();
  const dialog=page.getByRole('dialog');
  await dialog.waitFor();
  assert.match(await dialog.locator('h2').evaluate(el=>getComputedStyle(el).fontFamily),/Barlow Condensed/);
  assert.match(await dialog.locator('h3').evaluate(el=>getComputedStyle(el).fontFamily),/Georgia/);
  await dialog.getByRole('button',{name:'Close project'}).click();
  assert.deepEqual(errors,[]);
  console.log('Passed shared heading and accent fonts, casing, weights and overflow across 13 routes at 4 viewport sizes, including Social project typography.');
} finally {await browser.close();}
