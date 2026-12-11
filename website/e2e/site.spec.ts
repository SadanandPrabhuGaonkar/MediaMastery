import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => { await page.addInitScript(() => sessionStorage.setItem("mm-intro", "1")); });

for (const path of ["/", "/services", "/work", "/work/transforming-goa", "/why", "/contact", "/privacy", "/terms", "/thank-you"]) {
  test(`${path} renders without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(errors).toEqual([]);
  });
}

test("the torn-poster intro appears and can be skipped", async ({ browser }) => {
  const page = await browser.newPage();
  await page.goto("http://localhost:3101/");
  await page.getByRole("button", { name: "Skip" }).click();
  await expect(page.locator("html")).not.toHaveClass(/intro-on/);
  await page.close();
});

test("services strips open on click, not on hover", async ({ page }) => {
  await page.goto("/");
  const strip = page.locator(".strip").nth(3);
  await strip.scrollIntoViewIfNeeded();
  await strip.hover();
  await expect(strip).toHaveAttribute("aria-expanded", "false");
  await strip.click();
  await expect(strip).toHaveAttribute("aria-expanded", "true");
});

test("work can be filtered and searched", async ({ page }) => {
  await page.goto("/work");
  await page.getByRole("button", { name: "Health", exact: true }).click();
  await expect(page.locator(".work-list .card")).toHaveCount(1);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await page.getByLabel("Search project").fill("zzzz");
  await page.getByRole("button", { name: "Show all projects" }).click();
  await expect(page.locator(".work-list .card").first()).toBeVisible();
});

test("a gallery opens in the viewer and closes", async ({ page }) => {
  await page.goto("/work/transforming-goa");
  await page.getByRole("button", { name: "Open Market" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the closing pitch carries the brand to the form, and sending thanks it", async ({ page }) => {
  const sent: unknown[] = [];
  await page.route("**/api/contact", (route) => { sent.push(route.request().postDataJSON()); return route.fulfill({ status: 200, body: "{}" }); });
  await page.goto("/");
  await page.getByLabel("Type your brand name").fill("Acme");
  await page.getByRole("button", { name: "Let’s talk" }).click();
  await expect(page).toHaveURL(/contact\?brand=Acme/);
  await expect(page.getByLabel("Brand Name *")).toHaveValue("Acme");
  await expect(page.locator(".wipe")).toHaveClass(/wipe-idle/);
  await page.getByLabel("Full Name *").fill("Test Person");
  await page.getByLabel("Email *").fill("test@example.com");
  await page.getByLabel("Phone Number *").fill("98765 43210");
  await page.getByRole("button", { name: "Send it", exact: true }).click();
  await expect(page).toHaveURL(/thank-you/);
  await expect(page.locator(".slap em")).toHaveText("Acme");
  expect(sent).toHaveLength(1);
  expect(sent[0]).toMatchObject({ name: "Test Person", brand: "Acme", email: "test@example.com", phone: "98765 43210", code: "+91", website: "" });
});

test("a message that fails to send says so and stays on the form", async ({ page }) => {
  await page.route("**/api/contact", (route) => route.fulfill({ status: 502, body: "{}" }));
  await page.goto("/contact?brand=Acme");
  await page.getByLabel("Full Name *").fill("Test Person");
  await page.getByLabel("Email *").fill("test@example.com");
  await page.getByLabel("Phone Number *").fill("98765 43210");
  await page.getByRole("button", { name: "Send it", exact: true }).click();
  await expect(page.locator("p[role=alert]")).toContainText("didn’t send");
  await expect(page).toHaveURL(/contact/);
});

test("the 404 posters pull off to reveal the ways out", async ({ page }) => {
  await page.goto("/nope");
  for (let i = 0; i < 3; i++) { await page.locator(".flyer.is-top").focus(); await page.keyboard.press("Enter"); }
  await expect(page.getByText("Bare wall.")).toBeVisible();
});

test("ticked services travel to the contact form", async ({ page }) => {
  await page.goto("/services");
  await page.getByRole("heading", { name: "SEO", level: 3 }).click();
  await page.getByRole("button", { name: "Start the brief" }).click();
  await expect(page).toHaveURL(/contact\?service=SEO/);
  await expect(page.getByRole("checkbox", { name: "SEO" })).toBeChecked();
});
