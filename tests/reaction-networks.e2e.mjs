// Run against vite preview. Match the build flags with CHEMISTRY=1 PHYSICS=1 BIOLOGY=1, or omit for the off build.
import assert from "node:assert/strict";
import { chromium } from "playwright";

const base = process.env.BASE ?? "http://localhost:3123";
const on = process.env.CHEMISTRY === "1";
const pagePath = "/chemistry/reaction-networks";
const root = await fetch(base + "/chemistry", { redirect: "manual" });
const listing = await fetch(base + pagePath);
const api = await fetch(base + "/api" + pagePath);
const home = await (await fetch(base)).text();
const sitemap = await (await fetch(base + "/sitemaps/pages.xml")).text();
assert.equal(root.status, on ? 307 : 404);
assert.equal(listing.status, on ? 200 : 404);
assert.equal(api.status, on ? 200 : 404);
assert.equal(home.includes('href="' + pagePath + '"'), on);
assert.equal(home.includes('class="domain chem"'), on && process.env.PHYSICS === "1");
assert.equal(sitemap.includes(pagePath), on);

if (on) {
  assert.equal(new URL(root.headers.get("location"), base).pathname, pagePath);
  const { catalogue, proposals } = await api.json();
  assert.ok(catalogue.length > 0);
  for (const item of catalogue) {
    assert.equal(item.brief, item.url + "/agent.txt");
    const brief = await fetch(base + new URL(item.brief).pathname);
    assert.equal(brief.status, 200);
    assert.ok((await brief.text()).includes(item.id));
  }
  for (const item of proposals) {
    assert.ok(!item.brief && item.leanDraft);
    assert.ok(item.url.endsWith("/pull/" + item.pr));
  }
  const browser = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || undefined });
  try {
    for (const width of [1280, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      const errors = [];
      page.on("pageerror", (err) => errors.push(err.message));
      await page.goto(base, { waitUntil: "networkidle" });
      if (width > 720 && process.env.PHYSICS === "1") {
        await page.locator(".domain.chem").click();
      } else {
        await page.locator(width > 720 ? ".desk-menu summary" : ".mobile-menu summary").first().click();
        await page.locator('nav a[href="' + pagePath + '"]:visible').click();
      }
      await page.waitForURL(base + pagePath);
      await page.getByRole("slider").waitFor();
      const rows = page.locator("article.row");
      const total = catalogue.length + proposals.length;
      assert.equal(await rows.count(), total);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.getByRole("slider").press("End");
      await page.getByText("20% A", { exact: true }).waitFor();
      await page.getByRole("button", { name: /GitHub proposals/ }).click();
      assert.equal(await rows.count(), proposals.length);
      assert.equal(await rows.locator('a[href$="/agent.txt"]').count(), 0);
      const search = page.getByRole("searchbox");
      if (proposals.length) {
        await search.fill("#" + proposals[0].pr);
        assert.equal(await rows.count(), 1);
        assert.equal(await rows.first().getAttribute("id"), proposals[0].id);
      }
      await search.fill("zz-no-match");
      await page.getByRole("button", { name: "Clear the filters" }).click();
      assert.equal(await rows.count(), total);
      await page.getByRole("button", { name: /In catalogue/ }).click();
      assert.equal(await rows.count(), catalogue.length);
      assert.equal(await rows.locator('a[href$="/agent.txt"]').count(), catalogue.length);
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
console.log("Chemistry preview passed with the flag " + (on ? "on" : "off"));
