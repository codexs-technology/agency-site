import { packageStartingPrices } from "../shared/service-pricing";
import { StartingPrice } from "./StartingPrice";
import {
  ArrowRight,
  Check,
  Code2,
  Cpu,
  Cloud,
  Smartphone,
  Mic,
  Workflow,
  ShieldCheck,
  Layers,
  ShoppingBag,
  Palette,
  TrendingUp,
  PenTool,
  Globe,
  ArrowUpRight,
} from "lucide-react";
import { checkoutHref, isPayablePackage } from "../shared/checkout";
import {
  business,
  checkoutUnavailableNotice,
  services,
  type SiteData,
} from "../shared/content";
import { BusinessDetails } from "./BusinessDetails";
import { Button, Section } from "./components";
import { Newsletter } from "./forms";
import {
  Photography,
  photographForProject,
  servicePhotography,
} from "./Photography";
import { ConvertedPrice } from "./ConvertedPrice";
import { CurrencySelector } from "./DisplayCurrency";

export const featuredServices = [
  [
    "web-development",
    "Website Development",
    "Fast, responsive websites built for your business.",
    Code2,
  ],
  [
    "mobile-app-development",
    "Mobile App Development",
    "Purposeful iOS and Android experiences.",
    Smartphone,
  ],
  [
    "ai-agents-automation",
    "AI Agent Development",
    "Intelligent agents with clear guardrails.",
    Cpu,
  ],
  [
    "custom-software",
    "Custom Software",
    "Tailored systems for your unique workflows.",
    Layers,
  ],
  [
    "saas-development",
    "SaaS Development",
    "Scalable platforms, from idea to product.",
    Globe,
  ],
  [
    "ecommerce-development",
    "E-commerce Development",
    "Considered storefronts and shopping journeys.",
    ShoppingBag,
  ],
  [
    "digital-marketing",
    "Digital Marketing",
    "SEO, campaigns and conversion foundations.",
    TrendingUp,
  ],
  [
    "ui-ux-design",
    "UI/UX Design",
    "Beautiful interfaces. Intuitive experiences.",
    Palette,
  ],
  [
    "branding-logo-design",
    "Branding & Logo Design",
    "A distinctive identity with a coherent system.",
    PenTool,
  ],
  [
    "cloud-api-integration",
    "Cloud & API Integration",
    "Connected infrastructure, data and tools.",
    Cloud,
  ],
] as const;

export function DeviceStudio({
  compact = false,
  variant = 0,
}: {
  compact?: boolean;
  variant?: number;
}) {
  return (
    <div
      className={`device-studio ${compact ? "studio-compact" : ""} variant-${variant % 5}`}
      role="img"
      aria-label={
        compact
          ? "Original illustrative product interface"
          : "Original laptop dashboard, AI agent and smartphone concept illustration"
      }
    >
      <div className="studio-orbit" />
      <div className="studio-grid" />
      <div className="laptop">
        <div className="laptop-screen">
          <div className="mock-sidebar">
            <span className="mock-logo">C.</span>
            {[0, 1, 2, 3, 4].map((n) => (
              <span key={n} className={n === variant % 5 ? "selected" : ""} />
            ))}
          </div>
          <div className="mock-dashboard">
            <div className="mock-topbar">
              <span>WORKSPACE / OVERVIEW</span>
              <span className="mock-avatar">C</span>
            </div>
            <div className="mock-title">
              Turn ideas
              <br />
              into possibility<span>.</span>
            </div>
            <div className="mock-metrics">
              <div>
                <small>PRODUCT</small>
                <strong>Connected</strong>
              </div>
              <div>
                <small>WORKFLOW</small>
                <strong>Designed</strong>
              </div>
              <div>
                <small>EXPERIENCE</small>
                <strong>Human</strong>
              </div>
            </div>
            <div className="mock-chart">
              <span>Activity overview · illustrative data</span>
              <svg viewBox="0 0 400 100" aria-hidden="true">
                <defs>
                  <linearGradient
                    id={`chart-${compact}-${variant}`}
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop stopColor="#FFAE45" stopOpacity=".3" />
                    <stop offset="1" stopColor="#FFAE45" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path
                  d="M0 85 L30 70 L65 78 L95 50 L130 60 L165 30 L200 45 L240 25 L270 40 L310 15 L350 30 L400 5 V100 H0Z"
                  fill={`url(#chart-${compact}-${variant})`}
                />
                <path
                  d="M0 85 L30 70 L65 78 L95 50 L130 60 L165 30 L200 45 L240 25 L270 40 L310 15 L350 30 L400 5"
                  fill="none"
                  stroke="#FFAE45"
                  strokeWidth="3"
                />
              </svg>
            </div>
            <div className="mock-bottom">
              <span>Design system</span>
              <span>API integration</span>
              <span>Automation</span>
            </div>
          </div>
        </div>
        <div className="laptop-base" />
      </div>
      <div className="floating-agent">
        <Cpu size={28} />
        <span>
          AI Agent<small>Human-guided intelligence</small>
        </span>
        <div className="waveform">▂▅▃▇▅▂▆▃▅▇▃▂</div>
      </div>
      <div className="phone">
        <span className="phone-notch" />
        <span className="phone-brand">CodesBoxs / MOBILE</span>
        <div className="phone-orb" />
        <strong>
          Smarter
          <br />
          business.
          <br />
          <em>By design.</em>
        </strong>
        <span className="phone-pill">Ideas → experiences</span>
      </div>
      {!compact && (
        <span className="studio-caption">
          ORIGINAL INTERFACE CONCEPT · NOT A LIVE PRODUCT
        </span>
      )}
    </div>
  );
}

export function PremiumServiceGrid() {
  return (
    <div className="premium-service-grid">
      {featuredServices.map(([slug, title, copy], i) => (
        <a
          className={`premium-service service-art-${i}`}
          key={slug}
          href={`/services/${slug}`}
        >
          <div className="service-visual">
            <Photography
              photo={servicePhotography[slug]}
              sizes="(max-width: 600px) 45vw, (max-width: 1000px) 30vw, 250px"
            />
          </div>
          <h3>{title}</h3>
          <p>{copy}</p>
          <span className="circle-arrow">
            <ArrowRight size={16} />
          </span>
        </a>
      ))}
    </div>
  );
}

/** Approved fixed-package terms while online checkout is switched off. */
const fixedPackageOfflineNote =
  "USD · one-time · fixed package price. The price is final and no tax is added. Online checkout is temporarily unavailable, so request this package and we will confirm payment arrangements in writing. Work outside the listed deliverables is quoted separately and starts only after your written approval.";

const packages = [
  {
    slug: "starter",
    name: "Website Development",
    engagement: "Project-Based Pricing",
    cta: "Discuss Your Website",
    copy: "For small businesses and starter projects.",
    features: [
      "Basic website or landing page",
      "Responsive design",
      "Contact form",
      "Basic SEO setup",
      "Revision scope agreed in writing",
    ],
  },
  {
    slug: "business",
    name: "Business Applications",
    engagement: "Milestone-Based Development",
    cta: "Plan Your Application",
    copy: "For growing businesses.",
    features: [
      "Advanced website or web application",
      "Custom UI/UX design",
      "SEO optimization",
      "CMS integration where applicable",
      "Revision scope agreed in writing",
    ],
  },
  {
    slug: "enterprise",
    name: "AI Automation Solutions",
    engagement: "Tailored AI Solutions",
    cta: "Explore AI Solutions",
    copy: "For connected workflows and human-supervised automation.",
    features: [
      "Custom software or SaaS consultation",
      "AI integration options",
      "Advanced functionality",
      "Dedicated project planning",
      "Scope-based revisions",
    ],
  },
];
export function PricingCards({
  records = [],
  paymentsEnabled = false,
}: {
  records?: Record<string, unknown>[];
  paymentsEnabled?: boolean;
}) {
  return (
    <div className="pricing-cards-panel">
      <CurrencySelector />
      <div className="premium-pricing-grid">
        {packages.map((fallback, i) => {
          const record = records.find(
            (r) =>
              r.slug === fallback.slug &&
              r.approved === 1 &&
              r.status === "published",
          );
          const p = record
            ? {
                ...fallback,
                name: String(record.title),
                copy: String(record.description),
                features: JSON.parse(String(record.features_json)) as string[],
              }
            : fallback;
          const fixedPackage = isPayablePackage(record);
          const payable = paymentsEnabled && fixedPackage;
          const usdMinor =
            record &&
            record.amount_minor !== null &&
            record.billing !== "quote" &&
            record.currency === "USD"
              ? Number(record.amount_minor)
              : record
                ? null
                : (packageStartingPrices[p.slug] ?? null);
          const price =
            usdMinor !== null ? (
              <>
                {!fixedPackage && (
                  <>
                    <small className="price-from">Starting from</small>{" "}
                  </>
                )}
                <StartingPrice usdMinor={usdMinor} />
              </>
            ) : record &&
              record.amount_minor !== null &&
              record.billing !== "quote" ? (
              <ConvertedPrice record={record} />
            ) : (
              p.engagement
            );
          return (
            <article
              className={`premium-price ${i === 1 ? "price-featured" : ""}`}
              key={p.slug}
            >
              <div className="package-label">
                <Layers size={28} />
                <div>
                  <h3>{p.name}</h3>
                  <p>{p.copy}</p>
                </div>
              </div>
              <strong className="package-price">{price}</strong>
              <p className="price-note">
                {payable
                  ? `USD · one-time · paid in full at checkout. ${String(record!.disclosures)}`
                  : fixedPackage
                    ? fixedPackageOfflineNote
                    : record
                      ? `${record.billing === "recurring" ? "Recurring engagement — billing interval agreed in quote." : record.billing === "one_time" ? "One-time engagement." : "Scope and fees agreed before work begins."} ${String(record.disclosures)}`
                      : `${p.engagement}. Starting price in USD; the final price for your scope is confirmed in a written quote before payment.`}
              </p>
              <ul>
                {p.features.map((f) => (
                  <li key={f}>
                    <Check size={14} />
                    {f}
                  </li>
                ))}
              </ul>
              <dl className="package-terms">
                <div>
                  <dt>{fixedPackage ? "Estimated delivery" : "Timeline"}</dt>
                  <dd>
                    {record
                      ? String(record.delivery)
                      : "Estimated after discovery; confirmed in your quote."}
                  </dd>
                </div>
                <div>
                  <dt>Revisions</dt>
                  <dd>
                    {record
                      ? String(record.revisions)
                      : "Rounds and acceptance criteria agreed before work."}
                  </dd>
                </div>
                <div>
                  <dt>Support</dt>
                  <dd>
                    Coverage and duration quoted separately unless included in
                    writing.
                  </dd>
                </div>
              </dl>
              {payable ? (
                <div className="price-actions">
                  <a className="button" href={checkoutHref(String(record!.id))}>
                    Buy Now
                    <ArrowUpRight size={17} aria-hidden="true" />
                  </a>
                  <a className="text-link" href="/start-project">
                    Discuss a custom project
                  </a>
                </div>
              ) : (
                <Button secondary={i !== 1} href="/start-project">
                  {p.cta}
                </Button>
              )}
            </article>
          );
        })}
      </div>
    </div>
  );
}

export function PackagePage({
  slug,
  records = [],
  paymentsEnabled = false,
}: {
  slug: string;
  records?: Record<string, unknown>[];
  paymentsEnabled?: boolean;
}) {
  const fallback = packages.find((item) => item.slug === slug);
  const record = records.find(
    (item) =>
      item.slug === slug && item.approved === 1 && item.status === "published",
  );
  const p =
    fallback && record
      ? {
          ...fallback,
          name: String(record.title),
          copy: String(record.description),
          features: JSON.parse(String(record.features_json)) as string[],
        }
      : fallback;
  const fixedPackage = isPayablePackage(record);
  const payable = paymentsEnabled && fixedPackage;
  const fixedPackageListed = records.some(isPayablePackage);
  return (
    <Section className="package-detail">
      <h1>
        {p
          ? fixedPackage
            ? `${p.name} package`
            : `${p.name} — scoped around your needs.`
          : "Simple Pricing for Every Need."}
      </h1>
      {p ? (
        <>
          <p>
            {p.copy}{" "}
            {payable
              ? "Buy this fixed-price package online, or request a quote for a custom scope."
              : fixedPackage
                ? checkoutUnavailableNotice
                : "This is an engagement inquiry, not a checkout."}
          </p>
          <ul>
            {p.features.map((f) => (
              <li key={f}>{f}</li>
            ))}
          </ul>
          {records
            .filter(
              (r) =>
                r.slug === slug && r.approved === 1 && r.status === "published",
            )
            .map((r) => (
              <div key={String(r.id)} className="panel">
                <h2>Package details</h2>
                <p>
                  Price:{" "}
                  {r.amount_minor !== null && r.billing !== "quote" ? (
                    <ConvertedPrice record={r} />
                  ) : (
                    p.engagement
                  )}{" "}
                  · {String(r.billing).replaceAll("_", " ")}
                </p>
                <p>Estimated delivery: {String(r.delivery)}</p>
                <p>Revisions: {String(r.revisions)}</p>
                <p>Exclusions: {String(r.exclusions)}</p>
                <p>
                  Fees and disclosures:{" "}
                  {payable ? String(r.disclosures) : fixedPackageOfflineNote}
                </p>
              </div>
            ))}
          {payable && (
            <div className="button-row">
              <a className="button" href={checkoutHref(String(record!.id))}>
                Buy Now
                <ArrowUpRight size={17} aria-hidden="true" />
              </a>
            </div>
          )}
          <div className="two-grid">
            <div className="panel">
              <h2>
                {payable ? "Need a different scope?" : "What your quote covers"}
              </h2>
              <p>
                Deliverables, delivery milestones, revision limits and
                acceptance criteria will be agreed in writing. Delivery starts
                only after the project agreement and any required deposit.
              </p>
            </div>
            <div className="panel">
              <h2>Clear boundaries</h2>
              <p>
                {fixedPackage
                  ? "The package price is a one-time USD price; it is final and no tax is added. Domains, hosting, third-party licences, advertising spend and ongoing maintenance are not included unless listed. Cancellation and refunds follow our published policies."
                  : "Hosting, third-party subscriptions, advertising spend, taxes and ongoing maintenance are excluded unless expressly included in the signed quote. Currency, billing frequency, cancellation and refund conditions must be confirmed before acceptance."}
              </p>
            </div>
          </div>
          <Button secondary={payable} href="/start-project">
            Request a {p.name} quote
          </Button>
        </>
      ) : (
        <>
          <p>
            {paymentsEnabled
              ? "Buy a fixed-price package online with secure checkout, or request a written quote for custom scope. Package prices are in USD and paid in full at checkout."
              : fixedPackageListed
                ? `Fixed-price packages are one-time prices in USD; the price is final and no tax is added. ${checkoutUnavailableNotice} Custom scope is confirmed in a written quote before any payment.`
                : "Choose a starting point. Prices are shown in USD; the final price for your scope is confirmed in a written quote before payment."}
          </p>
          <div>
            <h2 className="pricing-options-title">Choose your project focus</h2>
            <PricingCards records={records} paymentsEnabled={paymentsEnabled} />
          </div>
          <div className="panel billing-summary">
            <h2>How buying works</h2>
            <p>
              <strong>Fixed-price packages:</strong>{" "}
              {paymentsEnabled
                ? "choose a package, enter your details and billing address at checkout, and pay the full package price securely online. We then confirm your scope, contact person and the content or access we need, and start work."
                : "choose a package and send us a request. Online checkout is temporarily unavailable, so we confirm the package, your details and payment arrangements in writing. The full package price is paid before work starts; we then confirm your scope, contact person and the content or access we need, and start work."}
            </p>
            <p>
              <strong>Custom projects:</strong> discuss your requirements,
              review a written scope and quote, then approve the agreement
              before work begins. Milestone amounts are specified in that
              agreement. Recurring support requires a separate, explicit billing
              schedule; it is not automatically included.
            </p>
            <p>
              Delivery is digital: agreed source files, access, documentation or
              deployment handover. Each package includes 2 revision rounds; for
              custom projects, third-party costs, any applicable taxes,
              revisions and acceptance requirements are itemized in the written
              quote before you accept.
            </p>
            <h3>Currency and invoices</h3>
            <p>
              Package prices are charged in USD; other currencies are display
              estimates only. Written quotations for custom work state the
              currency, total fee, taxes, any deposit, milestone amounts and
              invoice due dates. Nothing is charged by submitting an inquiry.
            </p>
            <h3>Order and delivery records</h3>
            <p>
              Each order is confirmed in writing with the client’s details and
              authorized approver, and each invoice references the accepted
              package or quotation. At handover we record the delivered version,
              access transfer, your acceptance and any outstanding items.
            </p>
            <p>
              {paymentsEnabled
                ? "Payments are made through our secure website checkout, or by bank transfer against a CodesBoxs invoice. Card details are entered on our payment processor’s secure hosted page; CodesBoxs never sees or stores your card number or security code."
                : "Online checkout is temporarily unavailable and no payment is taken on this website. Packages and approved quotations are paid by bank transfer against a CodesBoxs invoice, or by another method agreed with you in writing."}{" "}
              CodesBoxs invoices are used only for CodesBoxs software services.
            </p>
            <a href="/service-delivery-policy">Service delivery policy</a>
            {" · "}
            <a href="/refund-policy">Refund policy</a>
            {" · "}
            <a href="/payment-policy">Payment policy</a>
          </div>
          <div
            className="comparison-scroll"
            tabIndex={0}
            role="region"
            aria-label="Engagement comparison"
          >
            <table className="engagement-comparison">
              <caption>
                Compare packages — work beyond the listed deliverables is quoted
                separately
              </caption>
              <thead>
                <tr>
                  <th scope="col">Focus</th>
                  <th scope="col">Website Development</th>
                  <th scope="col">Business Applications</th>
                  <th scope="col">AI Automation Solutions</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Planning</th>
                  <td>Pages, content and customer journeys</td>
                  <td>Roles, workflows and data model</td>
                  <td>Task boundaries, evaluation and human handoff</td>
                </tr>
                <tr>
                  <th scope="row">Deliverables</th>
                  <td>Responsive website and handover guide</td>
                  <td>Application, tests and integration documentation</td>
                  <td>
                    Scoped automation, evaluation cases and operating guide
                  </td>
                </tr>
                <tr>
                  <th scope="row">Billing</th>
                  {paymentsEnabled ? (
                    <td colSpan={3}>
                      Package price paid in full at checkout. Extra scope is
                      quoted separately; third-party and provider costs are
                      itemized.
                    </td>
                  ) : fixedPackageListed ? (
                    <td colSpan={3}>
                      One-time package price in USD, final with no tax added,
                      paid in full by invoice before work starts. Extra scope is
                      quoted separately; third-party and provider costs are
                      itemized.
                    </td>
                  ) : (
                    <>
                      <td>Project fee agreed in proposal</td>
                      <td>Agreed milestone invoices</td>
                      <td>
                        Agreed project milestones; provider costs itemized
                        separately
                      </td>
                    </>
                  )}
                </tr>
                <tr>
                  <th scope="row">Timing</th>
                  {paymentsEnabled || fixedPackageListed ? (
                    <>
                      <td>Estimated 7–10 business days</td>
                      <td>Estimated 3–5 weeks</td>
                      <td>Estimated 10–15 business days</td>
                    </>
                  ) : (
                    <td colSpan={3}>
                      Estimated after discovery, dependencies and acceptance
                      criteria are agreed. No universal turnaround is promised.
                    </td>
                  )}
                </tr>
                <tr>
                  <th scope="row">Revisions & support</th>
                  <td colSpan={3}>
                    {paymentsEnabled || fixedPackageListed
                      ? "2 revision rounds included in each package. Support coverage, duration and any recurring fees are agreed in writing. No automatic lifetime support."
                      : "Limits, coverage, duration and any recurring fees must be agreed in writing. No automatic lifetime support."}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="pricing-faq">
            <h2>Before you commission a project</h2>
            {[
              [
                "How do I request a proposal?",
                "Send a project inquiry with your goals, required services, dependencies and timing. We clarify scope before preparing a written proposal; an inquiry is not an order.",
              ],
              [
                "When are fees and currency confirmed?",
                "Your written proposal identifies currency, taxes, deliverables, any deposit, milestones and invoice due dates before you approve it. Engagement labels are not purchase prices.",
              ],
              [
                "How are changes handled?",
                "Revisions within the agreed scope follow the approved review process. New requirements need an updated scope, fee and estimate before additional work is authorized.",
              ],
              [
                "What happens at handover?",
                "Deliverables are reviewed against agreed acceptance tests. Handover records the supplied version, source/access transfer, documentation, open items and support scope.",
              ],
              [
                "Can I pay online?",
                paymentsEnabled
                  ? "Yes. Choose a fixed-price package, select Buy Now and complete checkout on our website. Payment is taken on our payment processor’s secure hosted page, which shows the payment methods available for your location. Custom quotations can also be paid by bank transfer against a CodesBoxs invoice."
                  : "Not at the moment. Online checkout is temporarily unavailable. Request a package or send a project inquiry and we will confirm the amount and payment arrangements with you in writing, such as bank transfer against a CodesBoxs invoice.",
              ],
            ].map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </>
      )}
    </Section>
  );
}

export function PremiumHome({ data }: { data: SiteData }) {
  return (
    <>
      <section className="premium-hero">
        <div className="hero-copy">
          <p className="eyebrow">DIGITAL ENGINEERING STUDIO</p>
          <h1>
            Engineering
            <br />
            <span>
              Intelligent Digital
              <br />
              Experiences.
            </span>
          </h1>
          <p>
            CodesBoxs creates high-performance websites, custom software,
            AI-powered automation, and innovative digital solutions for
            businesses worldwide.
          </p>
          <div className="button-row">
            <Button href="/services">Explore Services</Button>
            <Button secondary href="/start-project">
              Start a Project
            </Button>
          </div>
          <div className="premium-trust">
            <span>
              <Code2 size={19} />
              React & TypeScript
            </span>
            <span>
              <Cloud size={19} />
              Cloudflare architecture
            </span>
            <span>
              <ShieldCheck size={19} />
              Thoughtful engineering
            </span>
          </div>
        </div>
        <DeviceStudio />
      </section>
      <div className="premium-tech">
        <span>
          Technology options
          <br />
          for modern products
        </span>
        {[
          "React",
          "Next.js",
          "Node.js",
          "Python",
          "AWS",
          "OpenAI",
          "n8n",
          "Docker",
          "Firebase",
        ].map((t) => (
          <a href="/technologies" key={t}>
            {t}
          </a>
        ))}
      </div>
      <Section
        className="premium-light premium-services"
        eyebrow="OUR SERVICES"
      >
        <div className="premium-section-heading">
          <h2>
            Complete Digital Solutions
            <br />
            for <span>Modern Businesses.</span>
          </h2>
          <p>
            From idea to deployment, connected technology solutions to help your
            business grow, automate and succeed in the digital world.
          </p>
          <a className="outline-link" href="/services">
            View All Services <ArrowRight size={15} />
          </a>
        </div>
        <PremiumServiceGrid />
      </Section>
      <Section className="premium-ai" eyebrow="AI & AUTOMATION">
        <div className="ai-copy">
          <h2>
            Intelligence <span>Built</span>
            <br />
            Into Every <span>Workflow.</span>
          </h2>
          <p>
            From AI voice agents to workflow automation, we help businesses work
            smarter, serve better, and grow faster with intelligent technology.
          </p>
          <Button href="/solutions">Explore AI Solutions</Button>
        </div>
        <div className="automation-demo">
          <div className="automation-list">
            <Workflow size={25} />
            <h3>
              Automate
              <br />
              your business
            </h3>
            {[
              "Lead qualification",
              "Customer support",
              "Data processing",
              "CRM integrations",
            ].map((t) => (
              <span key={t}>
                <Check size={13} />
                {t}
              </span>
            ))}
          </div>
          <div className="voice-demo">
            <small>ILLUSTRATIVE INTERFACE</small>
            <h3>AI Voice Agent</h3>
            <div className="mic-orb">
              <Mic size={44} />
            </div>
            <strong>Designed to listen.</strong>
            <div className="waveform">▂▅▃▇▅▂▆▃▅▇▃▂▆▂▅▃</div>
            <p>Human handoff · Bounded actions</p>
          </div>
          <div className="workflow-demo">
            {["Trigger", "Qualify", "Review", "Connect"].map((t, i) => (
              <div key={t}>
                <span>{i + 1}</span>
                {t}
                {i < 3 && <i />}
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section className="premium-light premium-projects" eyebrow="OUR WORK">
        <div className="premium-section-heading">
          <h2>
            Featured Projects
            <br />& <span>Case Studies.</span>
          </h2>
          <p>
            Explore published work and clearly labeled original concept studies.
            No unverified client projects or results.
          </p>
          <a href="/portfolio" className="outline-link">
            View All Projects <ArrowRight size={15} />
          </a>
        </div>
        {data.projects.length ? (
          <div className="premium-project-grid">
            {data.projects.slice(0, 6).map((p) => (
              <a
                key={p.id}
                href={`/portfolio/${p.slug}`}
                className="premium-project"
              >
                <div className="project-photo-frame">
                  {photographForProject(p) ? (
                    <Photography
                      photo={photographForProject(p)!}
                      sizes="(max-width: 700px) 92vw, (max-width: 1000px) 45vw, 430px"
                    />
                  ) : (
                    <img
                      className="editorial-photo"
                      src={p.image}
                      width={960}
                      height={640}
                      alt={`${p.title} project visual`}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                </div>
                <div>
                  <small>
                    {p.is_concept
                      ? "ORIGINAL CONCEPT · NOT CLIENT WORK"
                      : p.category}
                  </small>
                  <h3>{p.title}</h3>
                  <p>{p.summary}</p>
                  <span className="circle-arrow">
                    <ArrowRight size={15} />
                  </span>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="portfolio-empty">
            <Layers size={32} />
            <h3>Your next idea belongs here.</h3>
            <p>
              Client case studies will appear after scope, ownership, assets and
              publication permission are verified.
            </p>
            <a href="/start-project" className="text-link">
              Discuss your project <ArrowRight size={16} />
            </a>
          </div>
        )}
      </Section>
      <Section className="premium-pricing" eyebrow="PRICING PLANS">
        <div className="pricing-layout">
          <div>
            <h2>
              Simple Pricing
              <br />
              for <span>Every Need.</span>
            </h2>
            <p>
              Choose an engagement model that fits your goals, or request a
              written proposal for a larger project.
            </p>
            <Button href="/start-project">Request a Project Proposal</Button>
            <p className="pricing-disclosure">
              {data.paymentsEnabled
                ? "Package prices are in USD and paid in full at secure checkout. Custom scope is confirmed in a written quote before any payment."
                : data.pricing?.some(isPayablePackage)
                  ? `Package prices are one-time prices in USD; the price is final and no tax is added. ${checkoutUnavailableNotice}`
                  : "Prices shown are starting prices in USD. The final price for your scope is confirmed in a written quote before any payment."}
            </p>
          </div>
          <PricingCards
            records={data.pricing}
            paymentsEnabled={data.paymentsEnabled}
          />
        </div>
      </Section>
      {!!data.testimonials?.length && (
        <Section
          className="premium-light"
          eyebrow="CLIENT FEEDBACK"
          title="What Our Clients Say."
        >
          <div className="three-grid">
            {data.testimonials.map((t) => (
              <figure key={String(t.id)}>
                <blockquote>{String(t.review)}</blockquote>
                <figcaption>
                  <strong>{String(t.name)}</strong>
                  <br />
                  {String(t.role)} {String(t.company)}
                </figcaption>
              </figure>
            ))}
          </div>
        </Section>
      )}
      <Section className="premium-closing">
        <div>
          <p className="eyebrow">LET’S WORK TOGETHER</p>
          <h2>
            Ready to Build Something
            <br />
            <span>Extraordinary?</span>
          </h2>
        </div>
        <div>
          <p>
            Turn your ideas into powerful digital solutions. Let's discuss your
            project and create something amazing together.
          </p>
          <div className="button-row">
            <Button href="/start-project">Start Your Project</Button>
            <Button secondary href="/contact">
              Schedule a Call
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}

export function PremiumFooter({ data }: { data: SiteData }) {
  const groups = {
    Services: featuredServices
      .slice(0, 3)
      .map(([slug, title]) => [title, `/services/${slug}`]),
    Company: [
      ["About Us", "/about"],
      ["Our Work", "/portfolio"],
      ["Pricing", "/pricing"],
      ["Blog", "/blog"],
      ["Careers", "/careers"],
      ["Contact Us", "/contact"],
    ],
    Legal: [
      ["Terms & Conditions", "/terms-of-service"],
      ["Privacy Policy", "/privacy-policy"],
      ["Refund Policy", "/refund-policy"],
      ["Cancellation Policy", "/cancellation-policy"],
      ["Payment Policy", "/payment-policy"],
      ["Chargeback & Dispute Policy", "/chargeback-dispute-policy"],
      ["GDPR Compliance", "/gdpr-compliance"],
      ["Service Delivery Policy", "/service-delivery-policy"],
      ["Cookie Policy", "/cookie-policy"],
    ],
  };
  return (
    <footer className="premium-footer">
      <div className="premium-footer-grid">
        <div>
          <a href="/" className="brand">
            <span className="premium-logo">⬡</span>CodesBoxs
          </a>
          <p>
            We create innovative digital solutions, intelligent automation, and
            scalable products for businesses worldwide.
          </p>
          <BusinessDetails />
          <nav className="social-links" aria-label="Official social media">
            {business.socials.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${social.name} (opens in a new tab)`}
              >
                <Globe size={18} aria-hidden="true" />
                <span>{social.name}</span>
              </a>
            ))}
          </nav>
        </div>
        {Object.entries(groups).map(([title, links]) => (
          <div key={title}>
            <h3>{title}</h3>
            {links.map(([label, href]) => (
              <a key={href} href={href}>
                {label}
              </a>
            ))}
          </div>
        ))}
        <div className="footer-newsletter">
          <h3>Newsletter</h3>
          <p>Product updates and engineering insights, with your consent.</p>
          <Newsletter data={data} />
        </div>
      </div>
      <div className="premium-footer-bottom">
        <span>
          © {new Date().getUTCFullYear()} {business.name}. All rights reserved.
        </span>
        <span className="cryptomus-verification">k8R2-pL9m-vQ</span>
        <a href="/privacy-policy">Privacy & data choices</a>
        <a href="#main">Back to top ↑</a>
      </div>
    </footer>
  );
}

// These safeguards are tested independently of provider configuration.
export const premiumServiceSlugs = featuredServices.map(([slug]) => slug);
export const availableServiceSlugs = services.map((s) => s.slug);
