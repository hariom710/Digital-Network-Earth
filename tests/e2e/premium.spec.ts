import { expect, test } from "@playwright/test";

test("premium demo mounts, exposes controls and stays keyboard accessible", async ({ page }) => {
  test.setTimeout(60_000);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("/premium.html");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator("#status")).toContainText("WebGL 2 ready");

  // Controls are native, labelled elements reachable by keyboard.
  await expect(page.getByLabel("Visual preset")).toBeVisible();
  await expect(page.getByRole("slider", { name: "Star density" })).toBeVisible();
  await page.getByLabel("Visual preset").focus();
  await expect(page.getByLabel("Visual preset")).toBeFocused();

  const getConfig = (): Promise<Record<string, unknown>> =>
    page.evaluate(() =>
      (
        window as unknown as { __dnePremium: { getConfig: () => Record<string, unknown> } }
      ).__dnePremium.getConfig(),
    );

  await page.getByLabel("Visual preset").selectOption("emerald");
  await page.getByRole("slider", { name: "Star density" }).fill("0.9");
  await expect.poll(async () => (await getConfig()).preset).toBe("emerald");
  const config = await getConfig();
  const background = config.background as Record<string, unknown>;
  expect(background.starDensity).toBeCloseTo(0.9, 5);

  await page.getByRole("button", { name: "Pause" }).click();
  await expect(page.getByRole("button", { name: "Resume" })).toBeVisible();
  await page.getByRole("button", { name: "Resume" }).click();

  await page.getByRole("button", { name: "Copy config" }).click();
  await expect(page.locator("#status")).toContainText(/configur/i);
  await expect(page.locator("#code")).not.toBeEmpty();

  await page.getByRole("button", { name: "Restore defaults" }).click();
  await expect.poll(async () => (await getConfig()).preset).toBe("reference-network");
  expect(errors).toEqual([]);
});

test("premium demo shows integration examples and respects reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/premium.html");
  await expect(page.locator("canvas")).toBeVisible();
  const config = await page.evaluate(() =>
    (
      window as unknown as { __dnePremium: { getConfig: () => Record<string, unknown> } }
    ).__dnePremium.getConfig(),
  );
  const rotation = config.rotation as Record<string, unknown>;
  expect(rotation.reducedMotion).toBe(true);

  await page.getByLabel("Integration example").selectOption("react");
  await expect(page.locator("#code")).toContainText("DigitalEarth");
  await page.getByLabel("Integration example").selectOption("r3f");
  await expect(page.locator("#code")).toContainText("DigitalEarthScene");
});
