import { expect, test } from "@playwright/test";

test("development smoke page loads the core module without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));

  await page.goto("/");
  await expect(page.locator("h1")).toHaveText("Digital Network Earth");
  await expect(page.locator("#version")).toHaveText("0.1.0-dev.0");
  await expect(page.locator("#geo-status")).toContainText("ok");
  expect(errors).toEqual([]);
});
