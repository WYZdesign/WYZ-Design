import { chromium, devices } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
const ctx = await browser.newContext({ ...devices["iPhone 13"] });
await ctx.addInitScript(() => {
  try { localStorage.setItem("wyz_cookie_consent", JSON.stringify({ necessary: true, analytics: false, marketing: false, timestamp: Date.now() })); } catch {}
});
const page = await ctx.newPage();
await page.goto("https://www.wyzdesign.com/photography", { waitUntil: "load", timeout: 60000 });
const samples = [];
for (let i = 0; i < 16; i++) {
  await page.waitForTimeout(700);
  const s = await page.evaluate(() => ({
    t: Math.round(performance.now()),
    locked: document.documentElement.dataset.splashLocked || null,
    gate: !!document.querySelector("[data-page-load-gate]"),
    bodyOverflow: document.body.style.overflow,
    touchAction: document.body.style.touchAction,
    y: Math.round(window.scrollY),
  }));
  samples.push(s);
}
console.log("SAMPLES", JSON.stringify(samples));

// CDP touch swipe
const client = await ctx.newCDPSession(page);
async function swipe() {
  await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 600 }] });
  for (let y = 580; y >= 200; y -= 40) {
    await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y }] });
    await page.waitForTimeout(16);
  }
  await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await page.waitForTimeout(700);
}
const before = await page.evaluate(() => window.scrollY);
await swipe();
const after = await page.evaluate(() => window.scrollY);
console.log("TOUCH SWIPE scrollY:", before, "->", after);
await browser.close();
