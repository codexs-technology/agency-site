-- Checkout billing details and package delivery estimates (additive; no data removed).
-- Billing details are customer-entered address fields only. Card data is never
-- collected or stored here: payment details are entered on the processor's hosted page.
ALTER TABLE orders ADD COLUMN billing_json TEXT CHECK(billing_json IS NULL OR json_valid(billing_json));
ALTER TABLE orders ADD COLUMN customer_notes TEXT NOT NULL DEFAULT '';
ALTER TABLE orders ADD COLUMN terms_version TEXT NOT NULL DEFAULT '';

-- Owner-approved estimated delivery timelines (approved 2026-12-01) and fixed-price
-- disclosures consistent with the approved Payment Policy ("Fixed-price packages are
-- paid in full at checkout") and Terms ("Requests outside the agreed scope are quoted
-- separately"). Prices, titles, features and approval state are unchanged.
UPDATE pricing_packages SET
  delivery = 'Estimated 7–10 business days from project start. The timeline starts once payment is received and we have your content and access.',
  disclosures = 'Fixed package price in USD, paid in full at checkout. Work outside the listed deliverables is quoted separately and starts only after your written approval.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'starter';
UPDATE pricing_packages SET
  delivery = 'Estimated 3–5 weeks from project start. The timeline starts once payment is received and we have your content and access.',
  disclosures = 'Fixed package price in USD, paid in full at checkout. Work outside the listed deliverables is quoted separately and starts only after your written approval.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'business';
UPDATE pricing_packages SET
  delivery = 'Estimated 10–15 business days from project start. The timeline starts once payment is received and we have your content and access.',
  disclosures = 'Fixed package price in USD, paid in full at checkout. Work outside the listed deliverables is quoted separately and starts only after your written approval.',
  updated_at = CURRENT_TIMESTAMP
WHERE id = 'enterprise';

-- Owner-approved 2026-12-01: two revision rounds per package, and package prices are
-- final with no tax added at checkout (taxes removed from the exclusions list).
UPDATE pricing_packages SET
  revisions = '2 consolidated revision rounds against the agreed brief. Changes outside the listed deliverables are quoted separately.',
  exclusions = 'Domains, hosting, third-party licences and advertising spend are not included and are itemized separately if needed.',
  features_json = replace(replace(features_json, '"Revision scope agreed in writing"', '"2 revision rounds"'), '"Scope-based revisions"', '"2 revision rounds"'),
  updated_at = CURRENT_TIMESTAMP
WHERE id IN ('starter', 'business', 'enterprise');
