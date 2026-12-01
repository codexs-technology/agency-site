-- DRAFT — NOT APPROVED — NOT A MIGRATION. Do not copy into migrations/ until the
-- owner approves every value below. Prepared 2026-12-01 from the unapproved
-- October 23 proposal (PHASE3-PRICING-REVIEW.md). Rows are inserted as
-- approved=0 / status='draft', so even if executed nothing is published or payable.
-- To publish: review in Commercial Admin, set approved=1 and status='published'.
--
-- Online checkout only accepts billing='one_time'. Recurring rows (digital
-- marketing, SEO) stay quote/invoice-only until a subscription flow is built and
-- the processor approves recurring billing.
--
-- Not covered (no matching service page exists, so nothing is drafted):
--   * IT Consulting           — no /services/it-consulting page or content.
--   * Business Automation     — currently sold as ai-agents-automation
--                               (existing approved $1,999 package).
--   * Branding / Brand Identity is the same page as Logo Design
--                               (/services/branding-logo-design).

INSERT INTO pricing_packages
  (id, slug, title, description, features_json, amount_minor, currency, billing, billing_interval,
   delivery, revisions, exclusions, disclosures, service_slug, approved, status)
VALUES
  ('logo-entry', 'logo-entry', 'Logo Design',
   'Logo-only entry package for new and growing brands.',
   '["2 initial logo directions","1 selected logo refined","SVG, PNG and PDF exports"]',
   7900, 'USD', 'one_time', '',
   'Estimated 5–7 business days from project start.',
   '2 consolidated revision rounds against the agreed brief.',
   'Complete brand book, trademark clearance, printing.',
   'Fixed package price in USD, paid in full at checkout. Work outside the listed deliverables is quoted separately and starts only after your written approval.',
   'branding-logo-design', 0, 'draft'),
  ('marketing-monthly', 'marketing-monthly', 'Digital Marketing — Monthly',
   'One-channel monthly content and reporting plan.',
   '["One channel plan","Up to 8 supplied/approved posts per month","One monthly report"]',
   19900, 'USD', 'recurring', 'monthly',
   'Monthly cycle starting after onboarding.',
   'Post edits within the monthly cycle.',
   'Advertising spend, filming, community moderation.',
   'Billed monthly in advance; cancel any time before the next billing date.',
   'digital-marketing', 0, 'draft'),
  ('seo-monthly', 'seo-monthly', 'SEO — Monthly',
   'Technical and on-page SEO for one site.',
   '["One site up to 10 pages","Technical and on-page review","Up to 5 page updates per month","Monthly report"]',
   14900, 'USD', 'recurring', 'monthly',
   'Monthly cycle starting after site access is provided.',
   'Not applicable.',
   'Backlinks, content production, ranking guarantees.',
   'Billed monthly in advance; cancel any time before the next billing date.',
   'seo', 0, 'draft');
