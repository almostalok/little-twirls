const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath:
      process.env.CHROME_PATH ||
      process.env.LOCALAPPDATA +
        "/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-win64/chrome-headless-shell.exe",
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1360, height: 900 },
    });
    const errors = [];
    page.on("pageerror", (e) => {
      errors.push(e.message);
      console.log(e.message);
    });
    page.setDefaultTimeout(3500);
    await page.goto("http://127.0.0.1:4173", { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    const shot = async (name, fullPage = false) =>
      page.screenshot({ path: name + ".jpg", fullPage, quality: 80 });
    const button = (name) =>
      page.getByRole("button", { name, exact: true }).first();
    const click = async (name) => button(name).click();
    const check = async (t) =>
      page.getByText(t, { exact: false }).first().waitFor();
    const close = () => click("Close");
    await shot("desktop", true);
    await click("Build your own");
    await shot("builder");
    await click("Next · Pick your blooms");
    await page
      .getByRole("button", { name: "Lilac", exact: true })
      .last()
      .click();
    await click("Next · Add little gifts");
    await click("Add Ferrero Rocher");
    await click("Add Ferrero Rocher");
    await click("Add Rose lipstick");
    assert(await button("Add Ferrero Rocher").isDisabled());
    await click("Next · Wrap it up");
    await click("Next · Tie the bow");
    await page.waitForTimeout(500);
    await shot("wrapped");
    await click("Add to bag");
    await click("Checkout");
    await page.getByLabel("PIN code").fill("999999");
    await check("Outside our delivery zones");
    await page.getByLabel("PIN code").fill("110001");
    await click("Test failure");
    await click("Retry reservation");
    await click("Test expiry");
    await click("Retry reservation");
    await page.getByLabel("Hide sender’s name").check();
    await page.getByText("Scheduled", { exact: false }).first().click();
    await page.getByLabel("Delivery date").fill("2030-12-31");
    await click("Simulate payment · UPI");
    await check("All wrapped up");
    await close();
    await click("Owner demo");
    await check("LT-1");
    await click("Gifts");
    await page.getByLabel("Total units").nth(1).fill("2");
    await click("Save changes");
    await check("Saved to demo store");
    await click("New order");
    await page.getByLabel("Optional extra").selectOption("1");
    await page.getByText("Record order", { exact: false }).click();
    await check("LT-2");
    await close();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await shot("mobile", true);
    await click("Build your own");
    await click("Next · Pick your blooms");
    await click("Next · Add little gifts");
    assert(await button("Add Rose lipstick").isDisabled());
    await shot("mobile-builder");
    await close();
    await click("Owner demo");
    await click("Advance demo clock 24 hours");
    await check("Expired");
    await close();
    await click("Build your own");
    await click("Next · Pick your blooms");
    await click("Next · Add little gifts");
    assert(await button("Add Rose lipstick").isEnabled());
    await close();
    await page.reload({ waitUntil: "networkidle" });
    await click("Account");
    await check("LT-1");
    await close();
    assert.deepEqual(errors, []);
    console.log("PASS");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
