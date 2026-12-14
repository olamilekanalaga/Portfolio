const { test, expect } = require("@playwright/test");
const AxeBuilder = require("@axe-core/playwright").default;
const fs = require("node:fs");
const routes = ["", "web3", "business", "about", "insights", "contact"];
for (const route of routes) {
  test(`${route || "home"} is accessible, responsive and preserves evidence`, async ({
    page,
  }) => {
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    for (const [label, width, height] of [
      ["desktop", 1440, 1000],
      ["mobile", 390, 844],
      ["narrow", 320, 760],
    ]) {
      await page.setViewportSize({ width, height });
      const response = await page.goto("/" + route);
      expect(response.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      expect(await page.title()).toContain("Olamilekan Alaga");
      expect(
        await page.locator('meta[property="og:image"]').getAttribute("content"),
      ).toContain((route || "home") + ".png");
      await page.evaluate(() => {
        document.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
      });
      await page.waitForFunction(() =>
        [...document.images].every((i) => i.complete && i.naturalWidth > 0),
      );
      await page.locator("footer").scrollIntoViewIfNeeded();
      await page.evaluate(() => document.fonts.ready);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBeTruthy();
      expect(
        await page
          .locator("img")
          .evaluateAll((imgs) =>
            imgs.every((i) => i.complete && i.naturalWidth > 0),
          ),
      ).toBeTruthy();
      if (label !== "narrow") {
        const a = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
          .analyze();
        expect(a.violations).toEqual([]);
        await page.evaluate(() => scrollTo(0, 0));
        fs.mkdirSync("artifacts/screenshots", { recursive: true });
        await page.screenshot({
          path: `artifacts/screenshots/${route || "home"}-${label}.png`,
          fullPage: true,
        });
      }
      if (label === "mobile") {
        await page.getByRole("button", { name: "Menu" }).click();
        await expect(page.getByRole("navigation")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(
          page.getByRole("button", { name: "Menu" }),
        ).toHaveAttribute("aria-expanded", "false");
      }
    }
    expect(errors).toEqual([]);
  });
}
test("DBB precedes markets, CVs stay unpublished, and enquiry prepares email", async ({
  page,
}) => {
  await page.goto("/");
  expect(
    await page.evaluate(
      () =>
        document
          .querySelector(".dbb")
          .compareDocumentPosition(document.querySelector("#markets")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ),
  ).toBeTruthy();
  await page.goto("/contact?interest=partnership");
  await expect(page.locator("select")).toHaveValue("partnership");
  await expect(page.locator('a[href$=".pdf"]')).toHaveCount(0);
  await page
    .getByLabel("What problem are you trying to solve?")
    .fill("Understand customer demand");
  await page.getByRole("button", { name: "Prepare an email" }).click();
  await expect(page.getByRole("status")).toContainText("Your draft is ready");
  await expect(
    page.getByRole("link", { name: "Open email draft" }),
  ).toHaveAttribute(
    "href",
    /mailto:Connect@olamilekanalaga.co.uk\?subject=A%20partnership&body=Understand%20customer%20demand/,
  );
  await page.goto("/business");
  await page.locator("details summary").first().click();
  await expect(
    page.getByText(
      "Are suppliers charging for more materials than they delivered?",
    ),
  ).toBeVisible();
  await page.goto("/#research");
  await expect(page).toHaveURL(/\/web3\/?#work/);
});
