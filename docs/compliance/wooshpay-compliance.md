# WooshPay compliance review: status

Last updated: 4 December 2026. Applicant: **CodesBoxs SMC Pvt Ltd** (codesboxs.com).

This file replaces an earlier version that described WooshPay *integration* and
wrongly listed Rapid Gateway as "Active" (citing `src/worker/rapidgateway-signature.ts`,
which does not exist). Do not use that earlier version as evidence.

WooshPay is **not integrated** in this codebase. No WooshPay code, keys or webhooks
exist, and none are needed for the review below.

## What WooshPay asked for

Email from WooshPay compliance (mariana@wooshpay.com), 27 October 2026, about
activating Gateway, account and smart_account:

1. The website must add a **Privacy Policy**, **GDPR compliance information** and a
   **Refund Policy**.
2. Because the website has no traffic, card payments need a review of **transaction
   history for the past 3 months**.

As of 4 December 2026 no reply had been sent to WooshPay.

| # | Requirement | Website / repository | Status |
|---|---|---|---|
| 1 | Privacy Policy | `/privacy-policy`, from `src/shared/policies.ts` | Published; wording updated 4 Dec 2026 (not yet deployed) |
| 1 | GDPR information | `/gdpr-compliance`, from `src/shared/policies.ts` | Published; wording updated 4 Dec 2026 (not yet deployed); legal review outstanding |
| 1 | Refund Policy | `/refund-policy`, from `src/shared/policies.ts` | Published; owner-approved refund wording unchanged |
| 2 | 3 months of transaction history | none | **Outstanding: no verified records exist** (see below) |

All policy pages are linked from the site footer and return HTTP 200. They are
owner-approved and **have not been reviewed by a lawyer**. Do not describe them to
WooshPay as legally approved.

## 1. Implemented in the repository (4 Dec 2026, verified locally, NOT deployed)

These changes exist only in the working tree. They reach codesboxs.com only after the
owner commits, pushes to the production branch (`feature/codesboxs-premium-production`)
and Cloudflare Pages rebuilds.

**Public online checkout switched off (owner decision 4 Dec 2026)**
- `src/worker/checkout-suspension.ts`: `PUBLIC_CHECKOUT_SUSPENDED = true`.
  `paymentReadiness()` (`src/worker/payments.ts`) reports disabled whatever the
  deployed `PAYMENTS_ENABLED` value is.
- `GET /api/payments/readiness` returns `{"enabled":false,"provider":null,"checkout":"disabled",...}`.
- `POST /api/checkout` returns 503. No order, payment attempt or PayMeGate call is
  created (covered by `tests/checkout-suspension.test.ts`).
- No Buy Now or `/checkout?package=` link is rendered on the home, pricing or
  service pages. `/checkout` and `/cart` say online checkout is temporarily
  unavailable and offer the existing invoice/quote request form.
- `wrangler.jsonc` production Worker: `PAYMENTS_ENABLED` changed to `"false"`.
- Unchanged: PayMeGate integration code, migrations, secrets, webhook endpoints,
  reconciliation of existing orders, order status, admin tools, contact, project
  inquiry and quote/invoice request forms.

**Content corrections**
- FAQ: removed "The privacy page is an owner-review draft"; it now refers visitors
  to the published Privacy Policy (`src/shared/content.ts`).
- Payment Policy: states online checkout is temporarily unavailable, that no payment
  is taken on the website, and that packages and quotations are paid by bank transfer
  against an invoice or another method agreed in writing. The list of card, wallet
  and cryptocurrency methods was removed because it was never verified.
- Refund Policy: the owner-approved sentence is kept word for word: "Approved refunds
  are paid within 7–10 business days to the original payment method where our payment
  processor supports it, or otherwise by bank transfer or another method agreed with
  you in writing."
- Checkout notice: removed "whatever notices the payment page shows". It now says
  refunds and cancellations follow the Cancellation and Refund Policies.
- Terms of Service: package orders are confirmed in writing while checkout is off.
  Package prices are one-time USD prices, final, with no tax added.
- Chargeback Policy: refers to "bank, payment processor or card issuer" instead of
  assuming card networks only.
- Pricing page:
  - Removed "These describe the proposed documentation process, not evidence of
    completed sales or gateway approval."
  - The three approved packages keep their exact prices ($499 / $1,499 / $1,999),
    one-time USD pricing, "price is final, no tax", 2 revision rounds and the approved
    estimates (7–10 business days / 3–5 weeks / 10–15 business days).
  - Removed wording that conflicted with those terms ("taxes … must be itemized",
    revision limits "agreed in writing").
- Privacy Policy service providers now names Cloudflare, Google (Gmail), Resend
  (notification email, once switched on) and PayMeGate (past online payments). The
  unverifiable claim that providers "process data only on our instructions" was
  removed.
- GDPR statement:
  - Applicability is now qualified ("where the GDPR or UK GDPR applies").
  - The unverified Standard Contractual Clauses claim was removed; the page now says
    transfer safeguards are under review.
  - The 72-hour breach notice is framed as the legal requirement, not a separate
    guarantee.
  - A new section states that no EU/UK Article 27 representative has been appointed
    and that the requirement is under review.
- Policy effective date changed from 1 December to 4 December 2026.

## 2. Requires owner action

- [ ] **Transaction history.** Collect real evidence, or sign the zero-history
      declaration (see below). Never create or edit statements or records.
- [ ] **Review and approve** the 4 Dec 2026 wording in `src/shared/policies.ts`
      (Terms, Privacy, GDPR, Payment, Chargeback) before it is deployed.
- [ ] **Confirm bank transfer** against a CodesBoxs invoice is available. The
      Payment Policy and pricing FAQ now name it as the payment route.
- [ ] **Deploy.** Commit, push to the production branch, let Pages rebuild, and
      redeploy the Worker (`npm run deploy`). Then check that
      `https://codesboxs.com/api/payments/readiness` returns `"enabled":false`.
- [ ] Optional identity improvements (no change made):
  - General inquiries use a Gmail address (codexstechnology@gmail.com).
  - Social handles use "Codex Technology" names.
  - No company registration number is published.
  - The business address is owner-confirmed but not independently
    document-verified (`src/shared/business-address.ts`).
- [ ] Optional: Privacy, Terms, Refund, Cookie, Payment and Service Delivery pages
      carry `noindex` and are left out of the sitemap (`src/worker/index.tsx`).
      Reviewers can still open them directly. Unchanged; tested in
      `tests/pages.test.ts`.

## 3. Requires Cloudflare dashboard access

- [ ] **Pages → agency-site → Settings → Variables:** set `PAYMENTS_ENABLED` to
      `false` so the dashboard matches the code. The code switch already forces
      checkout off, but the two should agree.
- [ ] **Scrape Shield → Email Address Obfuscation:** currently on. It replaces every
      email address in the page HTML with "[email protected]", so automated
      compliance crawlers may report no contact email. Consider turning it off.
- [ ] **DNS:** `www.codesboxs.com` does not resolve. Add a DNS record and a redirect
      to `https://codesboxs.com`, then test it.

## 4. Requires PayMeGate support

Only needed before online checkout is switched back on:
- [ ] The hosted payment page shows the merchant name "CodesBoxs LLC". It must show
      the legal entity, CodesBoxs SMC Pvt Ltd.
- [ ] The hosted page shows a fixed notice: "Payments are final and irreversible."
      This conflicts with the Refund Policy.
- [ ] Confirm how refunds are executed. PayMeGate's refunds endpoint only records
      refunds and does not move money.
- [ ] Confirm which payment methods are actually selectable for each package amount.

## 5. Requires legal review

- [ ] Whether an EU/UK representative (GDPR/UK GDPR Article 27) is required.
- [ ] International transfer safeguards for each provider (Cloudflare, Google,
      Resend, PayMeGate). Pakistan has no EU/UK adequacy decision.
- [ ] Lawful bases, retention periods and the liability and governing-law clauses
      in the Terms of Service.
- [ ] Final approval of the Privacy, GDPR, Refund, Cancellation and Chargeback text.

## 6. Requires WooshPay confirmation

- [ ] Whether WooshPay accepts a **zero-transaction-history declaration** with
      business evidence instead of 3 months of statements.
- [ ] Which documents it accepts (incorporation certificate, business bank
      statement, signed client contracts, paid invoices).
- [ ] Whether online checkout being switched off during review is acceptable.

## Transaction history: current facts

- No verified transaction records were found in the repository or compliance
  evidence. The production database was **not** queried for this review.
- Public PayMeGate payments were enabled in production by commit `46c77591`
  (29 November 2026), and package checkout launched with `a028beb9`
  (1 December 2026). Checkout stays live until this change is deployed. Before signing any declaration, the owner must check the PayMeGate
  dashboard, the admin Orders page and the business bank account. Any real
  payment must be declared.
- No three-month history exists to submit. Do not tell WooshPay that one does.
- A declaration template, which must be reviewed, completed truthfully and signed by
  the owner, is in
  [`wooshpay-zero-transaction-declaration-TEMPLATE.md`](wooshpay-zero-transaction-declaration-TEMPLATE.md).
  WooshPay must confirm whether it accepts it.
