# RAPID MERCHANT CHECKOUT READINESS REPORT — CodesBoxs SMC Pvt Ltd

Prepared 2026-12-01 · Repository `codesboxs-site`, branch `apple-pay-domain-verification` (base `7746ffd8`)
Status: **released to production 2026-12-01** with owner authorization (production D1 backed up and verified; migration 0013 applied to `agency-site-db`; all release gates passed). Owner approved on 2026-12-01: 2 revision rounds per package, "price is final, no tax", all PayMeGate methods listed in the Payment Policy, and the Payment/Privacy/Terms wording updates. Sections 12–14 below describe the pre-release state; see the final deployment report for live results.

Legend: **[IMPLEMENTED]** code exists in the working tree · **[TESTED]** verified by automated tests on this machine · **[AWAITING]** needs owner approval, credentials or deployment.

---

## 1. Existing checkout audit findings (before this change)

| Area | Finding |
|---|---|
| Framework | React 19 SSR + Hono on Cloudflare (Pages advanced mode for codesboxs.com, Worker for admin/cron), D1 database. |
| Payment backend | PayMeGate integration was complete and **live** (`/api/payments/readiness` → `enabled: true, mode: production`): server-side pricing, idempotent orders, verified webhooks, reconciliation, ledger. |
| Approved packages | Only 3 approved, published, one-time packages in production D1: Website Development $499 (`web-development`), Business Applications $1,499 (`custom-software`), AI Automation Solutions $1,999 (`ai-agents-automation`). |
| Customer-facing UI | Contradicted the backend and the owner-approved policies. Every surface said "Starting from… final price confirmed in a written quote before any payment", "Add to quote cart", "Online payment is pending provider approval; this flow stores a request, not a paid order". |
| Path to payment | Effectively none. Service pages added items without a package ID (always quote-only), pricing CTAs linked to `/start-project`, and the pay button appeared only after a multi-step "review" next to "Submit request — no payment". |
| Checkout data | No billing address. Country was typed as a 2-letter code. Success page needed a manual click and only showed raw status. |
| Package data | No delivery timelines (policy says "Each package lists an estimated delivery time"); disclosures said "final price confirmed in a written quote". |
| APIs | `/api/guest/catalog` returned `paymentEnabled: false` and "No online payment provider is active" while payments were live. |
| Rapid | **No Rapid integration exists.** `docs/compliance/rapid-gateway-compliance.md` claimed one and cited files that do not exist (now corrected). Only a 503 placeholder webhook. |
| Apple Pay | `/.well-known/apple-developer-merchantid-domain-association` served correctly (HTTP 200). Preserved. |

**Why Rapid rejected the site:** a reviewer could not buy anything. Every path led to a quote request, and the site itself stated that online payment was not active.

## 2. Identified discrepancies

1. UI copy contradicted the approved Terms ("A fixed-price package is ordered through our website checkout") and Payment Policy ("Fixed-price packages are paid in full at checkout").
2. Packages lacked delivery timelines required by the Service Delivery Policy.
3. Catalog API misreported payment availability.
4. Inaccurate Rapid compliance document.
5. Payment Policy (owner-approved legal text) still says "Online card payment becomes available at checkout once our processor account is activated" — **not changed** (legal text; see Blockers).
6. Production `PAYMEGATE_PAYMENT_METHODS="*"` may expose crypto methods, which the Payment Policy does not mention — **not changed** (see Blockers).
7. Package features say "Revision scope agreed in writing" while the Terms say each package states its revision rounds — **not changed** (no approved value).

## 3. Implemented corrections [IMPLEMENTED]

- **Buy Now** on the 3 approved packages: pricing cards, `/pricing/<package>`, the service page of each linked service, and the catalog. Each shows a fixed price with "USD · one-time · paid in full at checkout", deliverables, estimated delivery, exclusions and terms. Links go to `/checkout?package=<id>`; the server prices it.
- **Quote-only services** (all other services) keep an honest "Request a quote" flow with no payment button.
- **Checkout page** (`/checkout`):
  - Progress steps and a server-validated order summary (item, deliverables, delivery estimate, subtotal, tax line, total due, display-currency estimate).
  - Full name, email, optional company, and a billing address with a country list.
  - Optional project requirements.
  - Required acceptance of Terms, Payment, Refund and Cancellation policies, with the Privacy Policy linked.
  - Turnstile, a "Pay $X USD securely" button with processing states, a PCI note, and a sandbox banner in test mode.
- **Result pages:**
  - `/checkout/success` polls the verified order record with back-off and shows a **Payment confirmed** receipt (order, amount, reference, next steps), **Payment failed** with retry, or **Cancelled/expired** with a new checkout.
  - `/checkout/cancel` covers leaving the payment page, with a link to resume secure payment.
  - Visiting the URL alone never confirms payment.
- **Duplicate-purchase guard:** a warning appears on `/checkout` if an order was already started in this tab.
- **Server:**
  - `/api/checkout` requires and stores the billing address, requirements and the accepted policy version.
  - Client-supplied prices are rejected (strict schema).
  - The catalog/cart/estimate APIs report the real payment readiness.
  - Order status returns amount, currency and item titles, gated by the private access key.
- **Migration `0013_checkout_billing.sql`** (additive):
  - Adds the `orders.billing_json`, `customer_notes` and `terms_version` columns.
  - Sets the owner-approved delivery estimates (7–10 business days / 3–5 weeks / 10–15 business days) and fixed-price disclosures on the 3 packages.
  - **Prices unchanged.**
- Corrected `docs/compliance/rapid-gateway-compliance.md`. Added the 0013 step to `docs/PAYMEGATE_INTEGRATION.md`.
- `compliance/rapid-gateway/DRAFT-additional-packages.sql`: unapproved drafts for Logo, Digital Marketing and SEO, inserted as `approved=0, status='draft'`. Not a migration.

## 4. Modified files

`src/shared/checkout.ts` (new) · `src/web/GuestCommerce.tsx` · `src/web/PremiumHome.tsx` · `src/web/App.tsx` · `src/web/merchant.css` · `src/shared/content.ts` · `src/worker/checkout.ts` · `src/worker/guest-commerce.ts` · `src/worker/order-status.ts` · `src/worker/index.tsx` · `migrations/0013_checkout_billing.sql` (new) · `tests/paymegate.test.ts` · `e2e/checkout-purchase.spec.ts` (new) · `e2e/guest-commerce.spec.ts` · `e2e/phase2-commerce.spec.ts` · `scripts/prepare-local-tests.mjs` · `docs/compliance/rapid-gateway-compliance.md` · `docs/PAYMEGATE_INTEGRATION.md` · `compliance/rapid-gateway/DRAFT-additional-packages.sql` (new)

Not touched: payment provider code (`paymegate.ts`, `payment-lifecycle.ts`, `payment-store.ts`), security middleware, rate limits, Apple Pay route, DNS, `wrangler.jsonc`, legal policy text.

## 5. Service purchasing URLs (after deployment)

| Requested service | Status | URL |
|---|---|---|
| Website Development | **Buy Now — $499** | https://codesboxs.com/services/web-development · https://codesboxs.com/checkout?package=starter |
| Custom Software Development | **Buy Now — $1,499** | https://codesboxs.com/services/custom-software · https://codesboxs.com/checkout?package=business |
| AI Agent Development / Business Automation | **Buy Now — $1,999** | https://codesboxs.com/services/ai-agents-automation · https://codesboxs.com/checkout?package=enterprise |
| Logo Design / Branding & Brand Identity | Quote only (no approved package) | https://codesboxs.com/services/branding-logo-design |
| Digital Marketing | Quote only (no approved package) | https://codesboxs.com/services/digital-marketing |
| Search Engine Optimization | Quote only (no approved package) | https://codesboxs.com/services/seo |
| IT Consulting | **No service page exists** | — |

Pricing overview: https://codesboxs.com/pricing · Checkout: https://codesboxs.com/checkout · Order status: https://codesboxs.com/order-status

## 6. Payment gateway integration status

- **PayMeGate:** live in production before this work, and reused unchanged. This change only exposes it properly.
- **Rapid:** **not integrated.** No Rapid API documentation, sandbox or live credentials exist in the workspace. None were fabricated. The `PaymentProvider` interface in `src/worker/payments.ts` is the adapter point.

## 7. Sandbox payment test results

There are **no real sandbox credentials** (PayMeGate or Rapid) on this machine, so no sandbox transaction was executed against any provider, and none is claimed.

What was tested, and how:

| Scenario | Method | Result |
|---|---|---|
| Successful payment | Unit test with a mocked PayMeGate API on real SQLite with all migrations: cart → checkout → signed `order.paid` webhook → authenticated lookup → paid | PASS |
| Failed payment | Mock provider `FAILED` + reconciliation → status `failed`, no fulfillment | PASS |
| Cancelled / expired | Mock provider `EXPIRED` → status `cancelled`, no fulfillment | PASS |
| Webhook verification | Existing suite: HMAC, ±300 s window, wrong secret, colon separator, replay with different payload | PASS |
| Duplicate protection | Same event twice → one fulfillment; same cart twice → one provider order | PASS |
| Server-side price validation | Client `amount`/`amountMinor` → 400; package/service mismatch → 400; provider receives `499.00` | PASS |
| Customer info validation | Missing billing, invalid country, empty address, no consent → 400 with no provider call; browser-level required/email validation | PASS |
| Browser checkout UI | Real local Worker + D1 in local sandbox config (dummy key; Pay not clicked) | PASS |
| Confirmation / failure / cancel pages | Browser, rendered from synthetic local order records | PASS |

## 8. Live payment readiness

The code is ready to go live with PayMeGate once migration 0013 is applied and the build is deployed. For Rapid, live payments need Rapid's approval, API documentation and credentials, followed by an adapter and a sandbox matrix.

## 9. Security validation

- No card data touches CodesBoxs. Payment happens on the processor's hosted page, and only the server-issued, trusted `https://…/pay/<uuid>` URL is followed.
- The browser never sends prices. The server re-prices the stored cart and rejects any amount fields (strict schema).
- Existing controls are unchanged: same-origin checks, Turnstile, rate limits, verified webhooks, authenticated settlement lookup, idempotent orders and attempts, and private hashed access keys.
- No secrets in the diff (pattern scan). The local e2e dummy key is generated at runtime into the git-ignored `.dev.vars` and restored afterwards.
- Automated axe accessibility scan of the checkout: 0 violations. Two contrast issues were found during testing and fixed.

## 10. Legal compliance findings

| Item | Status |
|---|---|
| Business identity | CodesBoxs SMC Pvt Ltd in footer and policies. Owner confirms this is the Rapid applicant entity. |
| Contact | support@codesboxs.com, +92 341 2768875, business address in footer. |
| Terms / Privacy / Refund / Cancellation / Service Delivery / Payment / Chargeback / Cookie / GDPR | Present, owner-approved 28 Nov 2026, linked at checkout. |
| Subscription cancellation | Cancellation Policy covers recurring plans. No recurring checkout exists. |
| Address | Owner-confirmed; not independently document-verified (unchanged). |

## 11. Production build results

`npm run build` (typecheck + Vite + Pages bundle + `wrangler deploy --dry-run`): pass. Nothing was uploaded.

## 12. Test results

- Typecheck: pass · ESLint: pass · Prettier: pass
- Unit: **137 / 137 pass** (128 existing + 9 new)
- `npm run build` (typecheck, Vite, Pages bundle, `wrangler deploy --dry-run`): pass, nothing uploaded
- E2E purchase flow (sandbox config): **2 / 2 pass**
- E2E full regression (payments off, the default local config): **36 passed, 2 skipped (sandbox-only spec, by design), 1 failed**. The failure was the admin login in `e2e/api.spec.ts`, which returned 503 under full-suite load. Rerun on its own it **passes**. The login code is unchanged, and the README notes that local PBKDF2 hashing is expensive, so this is a timing flake, not a regression.
- After the final edit: unit tests 137/137, build, lint and format all pass again.

## 13. Deployment readiness

Ready for owner review. Required order:

1. Back up production D1.
2. Apply migration 0013 to `agency-site-db`.
3. Commit and push. Pages auto-deploys.
4. Smoke-test `/pricing` and Buy Now through to the PayMeGate page.

Deploying the code **before** the migration would break checkout. None of these steps has been performed.

## 14. Remaining blockers

1. **Owner approval** to commit, apply migration 0013 and deploy.
2. **Rapid integration:** API documentation, sandbox and live credentials, plus merchant approval from Rapid.
3. **Payment Policy text:** "Online card payment becomes available … once our processor account is activated" contradicts live checkout. It needs an owner-approved wording change.
4. **Payment methods:** `PAYMEGATE_PAYMENT_METHODS="*"` may include crypto, which isn't in the Payment Policy. Restrict the methods or update the policy.
5. **Revision rounds** for the 3 packages are not specified (Terms require it).
6. **Tax treatment:** checkout shows "None added at checkout". It needs professional confirmation, and the package exclusions text ("Taxes… itemized separately") should be reconciled with it.
7. **Packages for the remaining services:** Logo/Branding, Digital Marketing and SEO are quote-only. IT Consulting has no page. Drafts are in `DRAFT-additional-packages.sql`.
8. **Confirmation email:** delivery depends on the Resend configuration, which isn't verified in production. The UI does not promise an email.
9. **Real sandbox transaction** on PayMeGate (or Rapid) has not been executed.
