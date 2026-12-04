import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME_PATH ||
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: true,
});
const page = await browser.newPage({ reducedMotion: "reduce" });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error") errors.push(m.text());
});
const goto = async (path) => {
  await page.goto("http://127.0.0.1:4173" + path);
  await page.locator("h1").waitFor();
  await page.evaluate(() => document.fonts.ready);
  await page.getByRole("img", { name: "Welcome to CultreBoat", exact: true }).waitFor({state: "detached"});
};
try {
  const welcome = page.getByRole("img", { name: "Welcome to CultreBoat", exact: true });
  await page.emulateMedia({reducedMotion: "no-preference"});
  await page.setViewportSize({width: 320, height: 700});
  await page.goto("http://127.0.0.1:4173/work/aftershift");
  await welcome.waitFor();
  assert.equal(await welcome.innerText(), "");
  await welcome.locator("video").waitFor({state: "visible"});
  await page.waitForFunction(() => document.querySelector("video")?.currentTime > 0);
  assert.ok(await welcome.locator("video").evaluate(video => {
    const bounds = video.getBoundingClientRect();
    return Math.abs(bounds.x + bounds.width / 2 - innerWidth / 2) < 1
      && Math.abs(bounds.y + bounds.height / 2 - innerHeight / 2) < 1;
  }));
  assert.ok(await welcome.locator("video").evaluate(video => video.muted && !video.paused));
  assert.ok(await welcome.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
  assert.ok(await page.locator("main").evaluate(el => !!el.closest("[inert]")));
  await welcome.waitFor({state: "detached"});
  await page.reload();
  await welcome.waitFor();
  await welcome.locator("video").waitFor({state: "visible"});
  assert.ok(await welcome.locator("video").evaluate(video => video.currentTime < 1));
  await page.keyboard.press("Escape");
  await welcome.waitFor({state: "detached"});
  await page.locator("main").getByRole("link", {name: "All work", exact:true}).click();
  await page.waitForURL("**/work");
  assert.equal(await welcome.count(), 0);
  await page.emulateMedia({reducedMotion: "reduce"});
  for (const width of [320, 390, 768, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of [
      "/",
      "/work",
      "/services",
      "/about",
      "/contact",
      "/work/aftershift",
      "/work/soft-form",
      "/work/table-theory",
      "/work/still-hours",
      "/unknown",
    ]) {
      await goto(path);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " overflow at " + width,
      );
      for (const img of await page.locator("img").all()) {
        await img.scrollIntoViewIfNeeded();
        await img.evaluate((i) => i.decode());
        assert.ok(await img.evaluate((i) => i.naturalWidth > 0));
      }
    }
  }
  await goto("/work");
  await page.evaluate(() => window.scrollTo(0, 800));
  const header = page.locator("header");
  const nav = page.getByRole("navigation", {name: "Primary"});
  assert.ok(
    Math.abs(await nav.evaluate(el => el.getBoundingClientRect().top) - 8) < 1,
  );
  assert.ok(await header.evaluate(el => el.getBoundingClientRect().bottom < 0));
  assert.match(
    await nav.evaluate(el => getComputedStyle(el).backdropFilter),
    /blur/,
  );
  const primary = page.getByRole("navigation", {name: "Primary"});
  const homeLink = primary.getByRole("link", {name: "Home", exact: true});
  assert.equal(await homeLink.getAttribute("href"), "/");
  await homeLink.click();
  await page.waitForURL("**/");
  await goto("/work");
  for (const label of ["Branding", "Campaigns", "Digital", "Social", "All"]) {
    const button = page.getByRole("button", { name: label, exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    assert.equal(await button.getAttribute("aria-pressed"), "true");
    assert.equal(
      await page.locator('main a[href^="/work/"]').count(),
      label === "All" ? 4 : 2,
    );
  }
  await page.locator('main a[href="/work/soft-form"]').click();
  await page.getByRole("heading", { name: "Soft Form." }).waitFor();
  await page.getByRole("link", { name: /Next concept/ }).click();
  await page.getByRole("heading", { name: "Table Theory." }).waitFor();
  await goto("/services#social");
  await page.getByRole("link", { name: "Enquire about Social" }).click();
  const submit = page.getByRole("button", { name: "Submit", exact: true });
  await submit.click();
  assert.equal(await page.locator("[aria-invalid=true]").count(), 4);
  await page.getByLabel("Name", { exact: true }).fill("Studio visitor");
  await page.getByLabel("Email ID", { exact: true }).fill("bad");
  await page.getByLabel("Contact number", { exact: true }).fill("+91 98765 43210");
  await page.locator("textarea").fill("A new identity.");
  await submit.click();
  assert.equal(await page.locator("[aria-invalid=true]").count(), 1);
  assert.equal(await page.locator("#name").inputValue(), "Studio visitor");
  await page.locator("#email").fill("visitor@example.com");
  await submit.click();
  await page.getByRole("status").filter({ hasText: "ready to copy" }).waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await goto("/");
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").innerText(), "Skip to content");
  assert.equal(await primary.getByRole("link").count(), 7);
  await page.keyboard.press("Tab");
  assert.ok(await primary.getByRole("link", {name:"CultreBoat home", exact:true}).evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert.ok(await primary.getByRole("link", {name:"Home"}).evaluate(el => el === document.activeElement));
  await page.keyboard.press("Tab");
  assert.ok(await primary.getByRole("link", {name:"Design"}).evaluate(el => el === document.activeElement));
  await page.keyboard.press("Enter");
  await page.waitForURL("**/services#design");
  await page.setViewportSize({ width: 1440, height: 900 });
  await goto("/");
  const galleryColumns = page.locator("main [data-gallery-column]");
  const outerColumnEdges = await galleryColumns.evaluateAll(columns => {
    const first = columns[0].getBoundingClientRect();
    const last = columns[columns.length - 1].getBoundingClientRect();
    return { left: first.left, right: last.right };
  });
  assert.ok(outerColumnEdges.left < 144);
  assert.ok(outerColumnEdges.right > 1296);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollHeight <= innerHeight,
    ),
    "homepage should remain fixed without vertical page scrolling",
  );
  assert.equal(
    await page.locator("main").evaluate(el => Math.round(el.getBoundingClientRect().top)),
    0,
  );
  assert.equal(
    await page.locator("main [data-gallery-column]").first().evaluate(
      el => Math.round(el.getBoundingClientRect().top),
    ),
    0,
    "gallery columns should begin at the top edge behind the navigation",
  );
  assert.equal(await galleryColumns.count(), 3);
  assert.equal(await page.locator("main [data-gallery-image]").count(), 60);
  const imageRatios = await page.locator("main [data-gallery-image]").evaluateAll(
    images =>
      images.map(image => {
        const { width, height } = image.parentElement.getBoundingClientRect();
        return width / height;
      }),
  );
  assert.ok(
    imageRatios.length === 60 &&
      imageRatios.every(ratio => Math.abs(ratio - 9 / 16) < 0.01),
    "all gallery images should use a 9:16 portrait ratio",
  );
  const galleryData = await galleryColumns.evaluateAll(columns =>
    columns.map(column => ({
      direction: column.getAttribute("data-gallery-column"),
      images: Array.from(
        column.querySelectorAll("[data-gallery-image]"),
        image => image.getAttribute("data-gallery-image"),
      ),
    })),
  );
  assert.deepEqual(
    galleryData.map(column => column.direction),
    ["up", "down", "up"],
  );
  const columnRects = await galleryColumns.evaluateAll(columns =>
    columns.map(column => {
      const { left, right } = column.getBoundingClientRect();
      return { left, right };
    }),
  );
  const columnGaps = [
    columnRects[1].left - columnRects[0].right,
    columnRects[2].left - columnRects[1].right,
  ];
  assert.ok(
    Math.abs(columnGaps[0] - columnGaps[1]) < 1,
    "the horizontal gaps between all three gallery columns should be equal",
  );
  const gapLabels = await page.locator("main [data-gallery-gap-label]").evaluateAll(
    labels =>
      labels.map(label => {
        const { left, width, top, height } = label.getBoundingClientRect();
        return {
          text: label.firstElementChild.firstElementChild.textContent.replace(/\u00a0/g, " ").trim(),
          center: left + width / 2,
          centerY: top + height / 2,
          height,
          weight: getComputedStyle(label).fontWeight,
        };
      }),
  );
  assert.equal(gapLabels.length, 2);
  assert.ok(gapLabels.every(label => label.text === "DESIGN · PR · SOCIAL ·"));
  assert.ok(
    Math.abs(gapLabels[0].center - (columnRects[0].right + columnRects[1].left) / 2) < 5 &&
      Math.abs(gapLabels[1].center - (columnRects[1].right + columnRects[2].left) / 2) < 5,
    "vertical labels should sit centered in the column gaps",
  );
  const viewportHeight = page.viewportSize().height;
  assert.ok(
    gapLabels.every(label => Math.abs(label.centerY - viewportHeight / 2) < 1 &&
      Math.abs(label.height - viewportHeight) < 1 && label.weight === "700"),
    "bold vertical labels should fill the viewport height",
  );
  for (const column of galleryData)
    assert.equal(new Set(column.images).size, 10);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await goto("/");
  const galleryTracks = page.locator("main [data-gallery-track]");
  const labelTrack = page.locator("main [data-gallery-gap-label] > div").first();
  const labelBeforeMotion = await labelTrack.evaluate(el => el.getBoundingClientRect().top);
  const getTrackTops = () =>
    galleryTracks.evaluateAll(tracks =>
      tracks.map(track => track.getBoundingClientRect().top),
    );
  const beforeMotion = await getTrackTops();
  await page.waitForTimeout(500);
  const afterMotion = await getTrackTops();
  assert.ok(afterMotion[0] < beforeMotion[0]);
  assert.ok(afterMotion[1] > beforeMotion[1]);
  assert.ok(afterMotion[2] < beforeMotion[2]);
  assert.ok(await labelTrack.evaluate(el => el.getBoundingClientRect().top) > labelBeforeMotion,
    "vertical labels should scroll continuously downwards");
  assert.deepEqual(errors, []);
  console.log("Passed responsive, route, gallery motion, image and keyboard checks.");
} finally {
  await browser.close();
}
