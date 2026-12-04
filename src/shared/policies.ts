/**
 * Customer policies for CodesBoxs SMC Pvt Ltd. Owner-approved 2026-11-28 and 2026-12-01.
 * 2026-12-04: updated for the owner decision to suspend public online checkout, and
 * Privacy/GDPR statements limited to what can be verified. Not reviewed by a lawyer;
 * see docs/compliance/wooshpay-compliance.md for the items awaiting legal review.
 */
import { approvedBusinessAddress } from "./business-address";

export const policyEffectiveDate = "4 December 2026";

export const policySections: Record<string, [string, string][]> = {
  "/terms-of-service": [
    [
      "About these terms",
      "These terms govern use of codesboxs.com and the purchase of services from CodesBoxs SMC Pvt Ltd (“CodesBoxs”, “we”, “us”). By placing an order, accepting a quotation or making a payment you agree to these terms together with our Payment, Refund, Cancellation, Service Delivery and Privacy policies.",
    ],
    [
      "Services and orders",
      "CodesBoxs provides software development and digital services, including websites, web and mobile applications, SaaS, cloud, API integration, AI solutions and maintenance. Each service page lists what is included. A fixed-price package is ordered by requesting it from us; online checkout is temporarily unavailable, so we confirm the order and payment arrangements in writing. Custom work is ordered by accepting a written quotation that states scope, deliverables, milestones and price.",
    ],
    [
      "Prices and payment",
      "Package prices are one-time prices shown and charged in US dollars; the package price is final and no tax is added. Amounts in other currencies are estimates for display only. Prices include the deliverables listed for that package. Custom work is billed according to the milestones in the accepted quotation. Payment terms, accepted methods and security are described in our Payment Policy.",
    ],
    [
      "Revisions and changes",
      "Each package or quotation states the number of included revision rounds. Requests outside the agreed scope are quoted separately and only start after you approve the change in writing.",
    ],
    [
      "Intellectual property",
      "On full payment, ownership of the custom work created for you transfers to you, excluding pre-existing CodesBoxs tools and third-party components, which are licensed to you for use with the delivered work. Any different ownership terms will be stated in your quotation.",
    ],
    [
      "Quality and support",
      "We deliver work against the acceptance criteria in your package or quotation and fix defects reported within the support period stated there. We do not guarantee specific business results such as revenue, rankings or traffic.",
    ],
    [
      "Liability",
      "To the extent permitted by law, our total liability for any claim relating to an order is limited to the amount you paid for that order. Nothing in these terms limits rights that cannot be excluded under applicable law.",
    ],
    [
      "Governing law and disputes",
      "These terms are governed by the laws of the Islamic Republic of Pakistan. Please contact support first so we can try to resolve any concern; unresolved disputes are subject to the courts of Karachi, Pakistan.",
    ],
  ],
  "/privacy-policy": [
    [
      "Who we are",
      "CodesBoxs SMC Pvt Ltd is the data controller for personal information collected through codesboxs.com. Contact support@codesboxs.com for any privacy question or request.",
    ],
    [
      "Information we collect",
      "Contact, project and checkout forms collect the fields shown, such as name, email, optional phone and company, selected services, budget, timing, project description and consent. Newsletter subscriptions collect your email address and consent. Job applications collect the fields shown on the application form. Online checkout is currently unavailable. When it was available, buyers entered their name, email and billing address on our checkout form and payment details on our payment processor’s secure hosted page; CodesBoxs never receives or stores full card numbers or security codes.",
    ],
    [
      "How we use information",
      "We use information to respond to inquiries, prepare quotations, process and deliver orders, issue invoices, provide support, send newsletters you subscribed to, assess job applications, prevent fraud and abuse, and meet legal and accounting obligations. We do not sell personal information.",
    ],
    [
      "Service providers",
      "We use Cloudflare for website hosting, database storage, security and Turnstile abuse protection; Google (Gmail) for our business mailbox and, when job applications are open, for receiving applications; Resend to send order and inquiry notification emails once email delivery is switched on; and PayMeGate, the payment processor that handled online payments while website checkout was available and holds records of those payments. Each provider handles data under its own terms and privacy policy, and we share only the data each one needs to provide its service.",
    ],
    [
      "Cookies",
      "We use only essential cookies needed for security and signed-in administration. We do not use advertising or optional analytics cookies. See our Cookie Policy for details.",
    ],
    [
      "Retention",
      "Inquiry and quotation records are kept for up to 24 months after the last contact. Order, invoice and payment records are kept for as long as required by tax and accounting law. Newsletter data is kept until you unsubscribe. Job applications are kept for up to 12 months unless you ask us to delete them sooner.",
    ],
    [
      "Security",
      "We use encrypted connections (HTTPS), server-side validation, access controls and protected administrator sessions to protect your information. No online system is completely secure, so please do not send passwords or card numbers through contact forms or email.",
    ],
    [
      "Your rights",
      "You may request access to, correction of, deletion of, or a copy of your personal information, object to or restrict certain processing, and withdraw consent at any time. Email support@codesboxs.com; we respond within 30 days. Our service providers may process data outside your country, including in the United States. Residents of the EU/UK can find additional information, including about international transfers, in our GDPR Compliance statement.",
    ],
  ],
  "/gdpr-compliance": [
    [
      "Our commitment",
      "Where the General Data Protection Regulation (GDPR) or UK GDPR applies to our processing of personal data of individuals in the European Economic Area or United Kingdom, this statement explains how CodesBoxs SMC Pvt Ltd handles that data and how you can exercise your rights. It supplements our Privacy Policy.",
    ],
    [
      "Data controller",
      "The controller is CodesBoxs SMC Pvt Ltd. Data-protection contact: support@codesboxs.com.",
    ],
    [
      "Lawful bases",
      "Contract: to prepare quotations, process orders and deliver services you request. Legal obligation: to keep invoices and accounting records. Legitimate interests: to secure our website, prevent fraud and respond to business inquiries. Consent: for newsletters and optional communications, which you can withdraw at any time.",
    ],
    [
      "Your GDPR rights",
      "You have the right to access, rectify, erase, restrict and port your personal data, to object to processing based on legitimate interests, to withdraw consent, and not to be subject to solely automated decisions with legal effects. Send requests to support@codesboxs.com; we respond within one month and may ask you to verify your identity.",
    ],
    [
      "International transfers",
      "CodesBoxs is based in Pakistan, so personal data you send us is transferred outside the EEA/UK. It is processed by us in Pakistan and by the service providers named in our Privacy Policy (Cloudflare, Google, Resend and PayMeGate), which may process it in other countries, including the United States. We are reviewing the transfer safeguards each provider offers and will describe them here once confirmed. You can ask us at any time for information about how your data is transferred.",
    ],
    [
      "Data minimisation and retention",
      "We collect only the data needed for the purpose shown on each form and keep it for the periods set out in our Privacy Policy, after which it is deleted or anonymised.",
    ],
    [
      "Breach notification",
      "If a personal-data breach occurs, we will assess it promptly. Where the GDPR or UK GDPR requires it, we will notify the relevant supervisory authority within 72 hours of becoming aware of the breach and inform affected individuals without undue delay.",
    ],
    [
      "EU and UK representative",
      "CodesBoxs has not appointed a representative in the EU or UK under Article 27 of the GDPR or UK GDPR. Whether a representative is required for our activities is under review. In the meantime, EU and UK residents can contact us directly at support@codesboxs.com.",
    ],
    [
      "Complaints",
      "Please contact us first so we can help. You also have the right to lodge a complaint with the data-protection supervisory authority in your country of residence.",
    ],
  ],
  "/payment-policy": [
    [
      "Online checkout status",
      "Online checkout on codesboxs.com is temporarily unavailable while we complete verification with our payment providers. No payment can be made on this website at present. To order a package or start a project, contact support@codesboxs.com or send a project inquiry; we confirm the amount and payment arrangements with you in writing before any payment is taken.",
    ],
    [
      "Accepted payment methods",
      "While online checkout is unavailable, packages and approved quotations are paid by bank transfer against a CodesBoxs invoice, or by another method agreed with you in writing. We will update this policy before any online payment method is offered again.",
    ],
    [
      "Pricing and currency",
      "Prices are shown in US dollars before you order. Package prices are one-time prices; the package price is final and no tax is added. The amount due is stated on your invoice in the stated currency. Your bank may apply its own transfer, currency-conversion or foreign-transaction fees.",
    ],
    [
      "Payment schedule",
      "Fixed-price packages are paid in full before work starts unless the package states a deposit. Custom projects are billed by milestone as set out in the accepted quotation; work on each milestone starts after the related payment is received.",
    ],
    [
      "Payment security",
      "We never ask for card numbers, security codes or online-banking passwords by email, phone or contact form. Please check that invoices come from CodesBoxs and contact support@codesboxs.com if you are unsure about any payment request.",
    ],
    [
      "Receipts and invoices",
      "We send an invoice before payment and a payment confirmation once your payment is received, to the email address you gave us. Keep these for your records and quote your order or invoice reference in any support request.",
    ],
    [
      "Failed or duplicate payments",
      "If a payment fails, no order is started. If you pay the same invoice twice, contact support@codesboxs.com and the duplicate amount will be refunded in full within 7–10 business days.",
    ],
  ],
  "/refund-policy": [
    [
      "Overview",
      "Our refunds are based on project milestones so that you only pay for work that has started or been delivered. This policy applies to all packages and quotations purchased from CodesBoxs.",
    ],
    [
      "Before work begins",
      "If you cancel before any work has started on your order, you receive a 100% refund of the amount paid.",
    ],
    [
      "After work begins",
      "If you cancel after work has started, you receive a refund for every milestone that has not yet been started. Milestones that are in progress, completed or approved are non-refundable, and any work completed is delivered to you.",
    ],
    [
      "Non-refundable items",
      "Completed or approved milestones and third-party costs already paid on your behalf with your approval (such as domains, hosting, licences or app-store fees) are non-refundable.",
    ],
    [
      "How to request a refund",
      "Email support@codesboxs.com with your order reference, the name on the order and the reason for your request. We acknowledge every request within 3 business days and confirm the refundable amount in writing.",
    ],
    [
      "Refund processing time",
      "Approved refunds are paid within 7–10 business days to the original payment method where our payment processor supports it, or otherwise by bank transfer or another method agreed with you in writing. Your bank or card issuer may take additional time to show the credit on your statement.",
    ],
  ],
  "/cancellation-policy": [
    [
      "Cancelling an order",
      "You may cancel an order at any time by emailing support@codesboxs.com with your order reference. The cancellation takes effect on the date we receive your email.",
    ],
    [
      "What you receive",
      "Before work begins you receive a 100% refund. After work begins you receive a refund for all milestones not yet started, and we hand over any work completed up to the cancellation date, as described in our Refund Policy.",
    ],
    [
      "Recurring services",
      "Monthly or yearly support and maintenance plans can be cancelled at any time before the next billing date. Cancellation stops future charges; the current paid period continues until it ends.",
    ],
    [
      "Cancellation by CodesBoxs",
      "If we are unable to deliver an order, we will cancel it and refund all amounts paid for work that has not been delivered within 7–10 business days.",
    ],
  ],
  "/chargeback-dispute-policy": [
    [
      "Contact us first",
      "If you do not recognise a charge or are unhappy with a service, please contact support@codesboxs.com before disputing the payment with your bank. Most issues are resolved quickly, and approved refunds are issued within 7–10 business days.",
    ],
    [
      "Chargeback handling",
      "If a chargeback or payment dispute is raised, we will provide the bank, payment processor or card issuer concerned with the order record, accepted quotation, delivery evidence and customer communications. We respond to every dispute within the time limits that apply to it.",
    ],
    [
      "Fraudulent or unauthorised use",
      "If your card or account was used without your permission, contact your bank or card issuer and email us immediately. We will cancel any related order and cooperate fully with the investigation.",
    ],
    [
      "After a dispute",
      "Work on an order may be paused while a dispute is open. If a chargeback is resolved in our favour, the order continues under the original terms.",
    ],
  ],
  "/service-delivery-policy": [
    [
      "Digital delivery only",
      "All CodesBoxs services are delivered electronically. No physical shipping applies. Delivery may include source code, repository access, design files, documentation, deployed applications or account handover.",
    ],
    [
      "Starting your project",
      "After payment or acceptance of a quotation, we confirm the scope, your contact person and the content or access we need. Credentials are shared only through a secure method we agree with you, never through a public form.",
    ],
    [
      "Timelines",
      "Each package lists an estimated delivery time and each quotation lists milestone dates. We keep you updated at every milestone. Delays caused by missing content, late feedback or scope changes extend the timeline by the same period.",
    ],
    [
      "Revisions and acceptance",
      "You review each milestone against the agreed acceptance criteria and may request the number of revision rounds included in your package or quotation. A milestone is accepted when you approve it in writing.",
    ],
    [
      "Handover",
      "On final payment we transfer the agreed deliverables, access and documentation and confirm completion in writing.",
    ],
    [
      "Support and maintenance",
      "Bug fixes are included for the support period stated in your package or quotation. Ongoing maintenance is available as a separate monthly or yearly plan. Contact support@codesboxs.com with your order reference for help.",
    ],
  ],
  "/cookie-policy": [
    [
      "Essential cookies only",
      "codesboxs.com uses only essential cookies. An HTTP-only administrator session cookie (maximum eight hours, Secure and SameSite protected) supports signed-in administration. It is not used for advertising.",
    ],
    [
      "Security services",
      "Cloudflare and Cloudflare Turnstile may process browser and connection information to protect our forms and website from abuse and automated attacks.",
    ],
    [
      "No tracking or advertising",
      "We do not use analytics, advertising or social-media tracking cookies, so no optional cookie consent is required. If this changes, we will ask for your consent before any optional cookies are set.",
    ],
    [
      "Managing cookies",
      "You can view or delete stored site data in your browser settings. Blocking essential cookies may stop secure forms or sign-in from working.",
    ],
  ],
};

for (const sections of Object.values(policySections)) {
  sections.push([
    "Contact us",
    `CodesBoxs SMC Pvt Ltd, ${approvedBusinessAddress()} Support: support@codesboxs.com. Business inquiries: codexstechnology@gmail.com. Telephone: +92 341 2768875. Effective date: ${policyEffectiveDate}.`,
  ]);
}
