import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { createHash, randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";

/**
 * Package purchase journey against a real local Worker + migrated D1, with a
 * LOCAL sandbox configuration (dummy pmg_test_ key, see prepare-local-tests).
 * Pay is never clicked, so no request reaches the payment provider. Result
 * states are rendered from synthetic local order records. Evidence only.
 */
const evidence = "compliance/rapid-gateway/screenshots/checkout";
mkdirSync(evidence, { recursive: true });
const enabled = process.env.E2E_PAYMENTS === "sandbox";
test.skip(!enabled, "Run with E2E_PAYMENTS=sandbox");

function sql(command: string) {
  const dir = process.env.E2E_PERSIST_DIR;
  if (!dir) throw new Error("E2E_PERSIST_DIR is required");
  const r = spawnSync(
    "npx",
    [
      "wrangler",
      "d1",
      "execute",
      "codesboxs",
      "--local",
      "--persist-to",
      dir,
      "--command",
      command,
    ],
    { encoding: "utf8" },
  );
  if (r.status !== 0) throw new Error(r.stderr || r.stdout);
}
const noOverflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

test.beforeAll(() => {
  // Mirror the production catalog: three approved, published, one-time packages.
  sql(`UPDATE pricing_packages SET approved=1,status='published',
    service_slug=CASE id WHEN 'starter' THEN 'web-development' WHEN 'business' THEN 'custom-software' ELSE 'ai-agents-automation' END`);
});

test("customer selects a package and reaches a validated secure checkout", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/pricing");
  const buy = page.getByRole("link", { name: "Buy Now" });
  await expect(buy.first()).toBeVisible();
  for (const id of ["starter", "business", "enterprise"])
    await expect(
      page.locator(`a[href="/checkout?package=${id}"]`).first(),
    ).toBeVisible();
  await page.screenshot({ path: `${evidence}/01-pricing.png`, fullPage: true });

  await page.goto("/services/web-development");
  const offer = page.getByRole("heading", { name: "Pricing and purchase" });
  await offer.scrollIntoViewIfNeeded();
  await expect(page.getByText("Estimated 7–10 business days")).toBeVisible();
  await page
    .locator(".checkout-offer")
    .screenshot({ path: `${evidence}/02-service-package.png` });
  await page.getByRole("link", { name: "Buy Now" }).click();
  await expect(page).toHaveURL(/\/checkout\?package=starter$/);

  const summary = page.getByRole("complementary", { name: "Order summary" });
  await expect(summary.getByText("Total due today")).toBeVisible();
  await expect(summary.getByText("$499.00 USD").first()).toBeVisible();
  await expect(summary.getByText(/Estimated 7–10 business days/)).toBeVisible();
  await expect(summary.getByText("No tax added")).toBeVisible();
  await expect(
    page.getByText(/Test mode — sandbox payment processor/),
  ).toBeVisible();
  const pay = page.getByRole("button", { name: "Pay $499.00 USD securely" });
  await expect(pay).toBeEnabled();

  const form = page.locator("form.checkout-form");
  // Customer information validation: required fields block submission.
  await pay.click();
  await expect(page).toHaveURL(/\/checkout\?package=starter$/);
  expect(await form.locator(":invalid").count()).toBeGreaterThan(0);
  await form.getByLabel("Email address").fill("not-an-email");
  expect(
    await form
      .getByLabel("Email address")
      .evaluate((el: HTMLInputElement) => el.validity.valid),
  ).toBe(false);

  await form.getByLabel("Full name").fill("Synthetic QA Buyer");
  await form.getByLabel("Email address").fill("synthetic-qa@example.invalid");
  await form.getByLabel("Company (optional)").fill("Example Co (synthetic)");
  await form.getByLabel("Address line 1").fill("1 Example Street");
  await form.getByLabel("City", { exact: true }).fill("Karachi");
  await form.getByLabel("State / province (optional)").fill("Sindh");
  await form.getByLabel("Postal code (optional)").fill("75400");
  await form.locator('select[name="country"]').selectOption("PK");
  await form
    .getByLabel("Anything we should know before we start?")
    .fill("Synthetic test order — five pages, English.");
  await form.getByRole("checkbox", { name: /I agree to the/ }).check();
  expect(await form.locator(":invalid").count()).toBe(0);
  for (const href of [
    "/terms-of-service",
    "/privacy-policy",
    "/refund-policy",
    "/payment-policy",
    "/cancellation-policy",
  ])
    expect(await form.locator(`a[href="${href}"]`).count()).toBeGreaterThan(0);
  await page.screenshot({
    path: `${evidence}/03-checkout-desktop.png`,
    fullPage: true,
  });
  for (const [width, name] of [
    [768, "04-checkout-tablet"],
    [390, "05-checkout-mobile"],
  ] as const) {
    await page.setViewportSize({ width, height: 1000 });
    expect(await noOverflow(page)).toBe(true);
    await page.screenshot({ path: `${evidence}/${name}.png`, fullPage: true });
  }
  const scan = await new AxeBuilder({ page }).include("#main").analyze();
  expect(scan.violations).toEqual([]);
  // Pay is intentionally not clicked: no real or sandbox provider credentials exist here.
});

test("confirmation, failure and cancellation come only from the verified order record", async ({
  page,
  browser,
}) => {
  const seed = (status: string) => {
    const id = randomBytes(32).toString("hex");
    const accessKey = randomBytes(32).toString("hex");
    const hash = createHash("sha256").update(accessKey).digest("hex");
    const items = JSON.stringify([
      { title: "Web Development — Website Development", quantity: 1 },
    ]).replaceAll("'", "''");
    sql(
      `INSERT INTO orders(id,package_id,customer_email,amount_minor,currency,status,idempotency_key,provider,access_hash,mode,customer_name,items_json)
       VALUES('${id}','starter','synthetic-qa@example.invalid',49900,'USD','${status}','e2e:${id}','paymegate','${hash}','sandbox','Synthetic QA Buyer','${items}')`,
    );
    if (status === "paid")
      sql(
        `INSERT INTO service_fulfillments(order_id,state) VALUES('${id}','onboarding')`,
      );
    return { id, accessKey, retry: "/checkout?package=starter" };
  };
  const show = async (status: string, path: string) => {
    const ref = seed(status);
    await page.goto("/");
    await page.evaluate(
      (value) => sessionStorage.setItem("cb_online_order", value),
      JSON.stringify(ref),
    );
    await page.goto(path);
    return ref;
  };
  await page.setViewportSize({ width: 1280, height: 1000 });

  await show("paid", "/checkout/success");
  await expect(
    page.getByRole("heading", { name: "Thank you — your order is confirmed." }),
  ).toBeVisible();
  await expect(page.getByText("$499.00 USD")).toBeVisible();
  await page.screenshot({
    path: `${evidence}/06-confirmation-paid.png`,
    fullPage: true,
  });

  await show("failed", "/checkout/success");
  await expect(
    page.getByRole("heading", { name: "Your payment did not go through." }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  await page.screenshot({
    path: `${evidence}/07-payment-failed.png`,
    fullPage: true,
  });

  await show("cancelled", "/checkout/success");
  await expect(
    page.getByRole("heading", {
      name: "This checkout was cancelled or has expired.",
    }),
  ).toBeVisible();
  await page.screenshot({
    path: `${evidence}/08-checkout-cancelled.png`,
    fullPage: true,
  });

  await show("checkout_created", "/checkout/cancel");
  await expect(
    page.getByRole("heading", {
      name: "You left the secure payment page before paying.",
    }),
  ).toBeVisible();
  await page.screenshot({
    path: `${evidence}/09-payment-not-completed.png`,
    fullPage: true,
  });

  // Visiting the success URL directly never fabricates a payment.
  const fresh = await browser.newPage();
  await fresh.goto("http://localhost:8787/checkout/success");
  await expect(
    fresh.getByText(/This page’s address alone never confirms a payment/),
  ).toBeVisible();
  await expect(fresh.getByText("Payment confirmed")).toHaveCount(0);
  await fresh.close();
});
