import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { readdirSync, readFileSync } from "node:fs";
import { api } from "../src/worker/api";
import pagesWorker from "../src/worker/pages";
import { PUBLIC_CHECKOUT_SUSPENDED } from "../src/worker/checkout-suspension";
import {
  CHECKOUT_DISABLED_REASON,
  paymentReadiness,
} from "../src/worker/payments";
import type { Env } from "../src/worker/types";

/**
 * The shipped build (no mock of checkout-suspension): even with PAYMENTS_ENABLED="true"
 * and a complete PayMeGate configuration, no public route can create a payable session.
 */
const configured = {
  PAYMENTS_ENABLED: "true",
  PAYMEGATE_MODE: "sandbox",
  PAYMEGATE_API_BASE_URL: "https://api.codesboxs.com/v1",
  PAYMEGATE_CHECKOUT_ORIGIN: "https://pay.codesboxs.com",
  PAYMEGATE_WORKSPACE: "codesboxs-llc",
  PAYMEGATE_PAYMENT_METHODS: "*",
  PAYMEGATE_API_KEY: "pmg_test_unit_only_key_0001",
  PAYMEGATE_WEBHOOK_SECRET: "whsec_sandbox_test_secret_value_0001",
};
const context = {
  waitUntil() {},
  passThroughOnException() {},
} as unknown as ExecutionContext;

function database() {
  const sql = new DatabaseSync(":memory:");
  sql.exec("PRAGMA foreign_keys=ON");
  for (const file of readdirSync("migrations")
    .filter((n) => n.endsWith(".sql"))
    .sort())
    sql.exec(readFileSync(`migrations/${file}`, "utf8"));
  sql.exec(`UPDATE pricing_packages SET approved=1,status='published',
    service_slug=CASE id WHEN 'starter' THEN 'web-development' WHEN 'business' THEN 'custom-software' ELSE 'ai-agents-automation' END`);
  type Value = string | number | null;
  const prepare = (query: string) => {
    let values: Value[] = [];
    const statement = {
      bind(...input: Value[]) {
        values = input;
        return statement;
      },
      async first() {
        return sql.prepare(query).get(...values) ?? null;
      },
      async all() {
        return { results: sql.prepare(query).all(...values) };
      },
      async run() {
        const r = sql.prepare(query).run(...values);
        return { meta: { changes: Number(r.changes) } };
      },
      execute() {
        return sql.prepare(query).run(...values);
      },
    };
    return statement;
  };
  const db = {
    prepare,
    async batch(statements: ReturnType<typeof prepare>[]) {
      sql.exec("BEGIN");
      try {
        const results = statements.map((s) => s.execute());
        sql.exec("COMMIT");
        return results;
      } catch (error) {
        sql.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
  const count = (q: string) =>
    Number((sql.prepare(q).get() as { n: number }).n);
  return { sql, db, count };
}

let ctx: ReturnType<typeof database>;
let env: Env;
let fetchMock: ReturnType<typeof vi.fn>;
beforeEach(() => {
  ctx = database();
  // Any provider call would be a failure; currency lookups get no rates.
  fetchMock = vi.fn(async () => new Response("{}", { status: 503 }));
  vi.stubGlobal("fetch", fetchMock);
  env = {
    DB: ctx.db,
    ASSETS: {} as Fetcher,
    ENVIRONMENT: "development",
    LOCAL_TEST_MODE: "true",
    PUBLIC_SITE_URL: "https://codesboxs.com",
    ...configured,
  } as Env;
});
afterEach(() => {
  ctx.sql.close();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

const post = (path: string, body: unknown) =>
  api.request(
    `http://localhost${path}`,
    {
      method: "POST",
      headers: {
        Origin: "http://localhost",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    },
    env,
  );
const page = async (path: string) => {
  const res = await pagesWorker.fetch(
    new Request(`https://codesboxs.com${path}`),
    env,
    context,
  );
  return { status: res.status, html: await res.text() };
};
const providerCalls = () =>
  fetchMock.mock.calls.filter(([url]) =>
    String(url).startsWith("https://api.codesboxs.com"),
  );

describe("public checkout suspension (owner decision 2026-12-04)", () => {
  it("is switched on in the shipped build", () => {
    expect(PUBLIC_CHECKOUT_SUSPENDED).toBe(true);
  });

  it("reports checkout disabled even with a complete PayMeGate configuration", async () => {
    expect(paymentReadiness(env)).toEqual({
      enabled: false,
      provider: null,
      checkout: "disabled",
      reason: CHECKOUT_DISABLED_REASON,
    });
    const res = await api.request(
      "http://localhost/payments/readiness",
      {},
      env,
    );
    expect(res.status).toBe(200);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.enabled).toBe(false);
    expect(body.checkout).toBe("disabled");
    expect(String(body.reason)).toMatch(/temporarily unavailable/);
  });

  it("fails closed on POST /checkout without creating orders or provider sessions", async () => {
    const cart = await post("/guest/carts", [
      { service: "web-development", packageId: "starter", quantity: 1 },
    ]);
    expect(cart.status).toBe(201);
    const { id, key } = (await cart.json()) as { id: string; key: string };
    const res = await post("/checkout", {
      cartId: id,
      cartKey: key,
      name: "Bypass Attempt",
      email: "buyer@example.com",
      company: "",
      billing: {
        line1: "1 Example Street",
        line2: "",
        city: "Karachi",
        region: "Sindh",
        postalCode: "75400",
        country: "PK",
      },
      requirements: "",
      consent: true,
      turnstileToken: "",
    });
    expect(res.status).toBe(503);
    expect(((await res.json()) as { error: string }).error).toBe(
      CHECKOUT_DISABLED_REASON,
    );
    expect(ctx.count("SELECT COUNT(*) n FROM orders")).toBe(0);
    expect(ctx.count("SELECT COUNT(*) n FROM payment_attempts")).toBe(0);
    expect(providerCalls()).toEqual([]);
  });

  it("keeps the invoice/quote request flow working", async () => {
    const cart = await post("/guest/carts", [
      { service: "web-development", packageId: "starter", quantity: 1 },
    ]);
    const { id, key } = (await cart.json()) as { id: string; key: string };
    const res = await post("/guest/requests", {
      cartId: id,
      cartKey: key,
      name: "Invoice Request",
      email: "client@example.com",
      country: "PK",
      company: "",
      notes: "Starter package",
      requestType: "invoice",
      currency: "USD",
      consent: true,
      turnstileToken: "",
      website: "",
    });
    expect(res.status).toBeLessThan(300);
    expect(ctx.count("SELECT COUNT(*) n FROM guest_requests")).toBe(1);
    expect(ctx.count("SELECT COUNT(*) n FROM orders")).toBe(0);
  });

  it("reports the catalog as not payable online", async () => {
    const res = await api.request(
      "http://localhost/guest/catalog?currency=USD",
      {},
      env,
    );
    const body = (await res.json()) as Record<string, unknown>;
    expect(body.paymentEnabled).toBe(false);
    expect(body.settlementCurrencies).toEqual([]);
  });

  it("renders no Buy Now action but keeps the approved package terms", async () => {
    for (const path of ["/", "/pricing", "/services/web-development"]) {
      const { html } = await page(path);
      expect(html).not.toContain("/checkout?package=");
      expect(html).not.toContain(">Buy Now");
    }
    const { html } = await page("/pricing");
    for (const price of ["$499.00", "$1,499.00", "$1,999.00"])
      expect(html).toContain(price);
    expect(html).toContain("2 consolidated revision rounds");
    expect(html).toContain("no tax is added");
    expect(html).toContain("Estimated 7–10 business days");
    expect(html).toContain("Estimated 3–5 weeks");
    expect(html).toContain("Estimated 10–15 business days");
    expect(html).toContain("Online checkout is temporarily unavailable");
    expect(html).not.toContain("not evidence of completed sales");
    expect(html).not.toMatch(/Interac|Cash App|Skrill|Venmo/);
  });

  it("does not present the checkout page as an available payment step", async () => {
    const { status, html } = await page("/checkout");
    expect(status).toBe(200);
    expect(html).not.toContain("pay securely");
    expect(html).toContain("Online checkout is temporarily unavailable");
  });

  it("publishes a payment policy that states checkout is unavailable", async () => {
    const { status, html } = await page("/payment-policy");
    expect(status).toBe(200);
    expect(html).toContain(
      "Online checkout on codesboxs.com is temporarily unavailable",
    );
    expect(html).not.toMatch(
      /Apple Pay|Google Pay|Cash App|Venmo|Skrill|Interac/,
    );
  });
});
