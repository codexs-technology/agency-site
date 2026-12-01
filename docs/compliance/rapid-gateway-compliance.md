# Rapid Gateway Compliance

Corrected 2026-12-01. An earlier version of this file said Rapid Gateway was
integrated and cited `src/worker/rapidgateway-signature.ts`,
`tests/rapidgateway.test.ts` and `e2e/rapidgateway.spec.ts`. None of those files
exist. Do not submit that earlier version as evidence.

## Actual status

- **No Rapid API integration exists.** No Rapid credentials, API documentation,
  sandbox account or merchant approval is available in this repository.
- `POST /api/payments/rapidgateway/webhook` is a fail-closed placeholder that
  returns 503 and stores nothing (`src/worker/api.ts`).
- The live website checkout uses the existing **PayMeGate** integration
  (`src/worker/paymegate.ts`, `src/worker/checkout.ts`). See
  `docs/PAYMEGATE_INTEGRATION.md`.
- `src/worker/payments.ts` defines the provider-neutral `PaymentProvider`
  interface (`createCheckout`, `verifyWebhook`, `reconcile`, `refund`), which a
  Rapid adapter would implement.

## What the checkout already provides (reusable for Rapid)

- Server-side pricing from approved D1 packages only (`authoritativeTotal`);
  the browser never sends an amount.
- One order per server-validated cart (unique `cart_id`), single-flight provider
  calls, and recovery before re-creation (idempotency).
- Hosted payment page only: card number and CVV never reach CodesBoxs servers.
- Verified webhooks (HMAC + timestamp window + event de-duplication), followed by
  an authenticated provider order lookup before any order is marked paid.
- Ledger with revisioned, atomic state changes; scheduled reconciliation for
  missed, failed, expired and refunded payments.
- Customer status lookup by private reference + access key; success pages never
  confirm payment from the URL.

## To add Rapid as a provider

1. Obtain from Rapid: API documentation (order/session creation, hosted page
   origin, webhook signature scheme, order lookup), sandbox credentials, and live
   credentials after approval.
2. Implement an adapter beside `paymegate.ts` using Rapid's official API/SDK, with
   the same trusted-URL, signature and authenticated-lookup checks.
3. Add `RAPID_*` secrets with `wrangler secret put` (never in Git or `wrangler.jsonc`).
4. Run the sandbox matrix (success, failure, cancel, duplicate webhook,
   reconciliation) before enabling live mode.
