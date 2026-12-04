import { useState, Component, type ReactNode } from "react";
import {
  ArrowUpRight,
  Check,
  Sparkles,
  Command,
  ShieldCheck,
} from "lucide-react";
import {
  business,
  engagementModels,
  faqs,
  industries,
  pageCopy,
  pages,
  services,
  stages,
  type ContentRecord,
  type SiteData,
} from "../shared/content";
import { Art, Button, ConsultationCTA, Header, Section } from "./components";
import { ContactForm, ProjectForm, request } from "./forms";
import {
  PremiumHome,
  PremiumFooter,
  PremiumServiceGrid,
  PackagePage,
} from "./PremiumHome";
import { BusinessDetails } from "./BusinessDetails";
import { PolicyPage } from "./PolicyPage";
import { CancellationPolicy } from "./CancellationPolicy";
import { ChargebackDisputePolicy } from "./ChargebackDisputePolicy";
import { GDPRCompliance } from "./GDPRCompliance";
import { PaymentPolicy } from "./PaymentPolicy";
import { policySections } from "../shared/policies";
import { SignatureProcess, SignatureWorkflow } from "./SignatureSystems";
import { CareersPage } from "./CareersPage";
import { NewsletterConfirm } from "./NewsletterConfirm";
import {
  Photography,
  photographForContent,
  photographForProject,
} from "./Photography";
import {
  GuestCatalog,
  GuestCommercePage,
  ServicePurchase,
} from "./GuestCommerce";

class ErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <main className="section">
        <h1>Something went wrong.</h1>
        <p>Please reload the page or contact us by email.</p>
        <a href={`mailto:${business.email}`}>{business.email}</a>
      </main>
    ) : (
      this.props.children
    );
  }
}
function Hero({
  title,
  description,
  eyebrow = "ENGINEERING DIGITAL EXCELLENCE",
  image,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  image?: string;
}) {
  return (
    <section className={`hero ${image ? "split-hero" : "page-hero"}`}>
      <div>
        <p className="eyebrow">
          <span className="status-dot" />
          {eyebrow}
        </p>
        <h1>{title}</h1>
        <p className="hero-description">{description}</p>
        <div className="button-row">
          <Button href="/start-project">Start Your Project</Button>
          <Button secondary href={image ? "/services" : business.booking}>
            {image ? "Explore Our Services" : "Book a Free Consultation"}
          </Button>
        </div>
        {image && (
          <div className="hero-note">
            <span>
              <ShieldCheck size={15} /> Thoughtful by design
            </span>
            <span>
              <Command size={15} /> Built for what’s next
            </span>
          </div>
        )}
      </div>
      {image && (
        <div className="hero-art">
          <div className="orbital-label label-top">
            <span className="status-dot" /> IDEAS → INTELLIGENT PRODUCTS
          </div>
          <Art
            name={image}
            alt="Original architectural geometry in titanium and warm charcoal"
            eager
          />
          <div className="orbital-label label-bottom">
            <CodeLabel />
            <span>
              Designed to connect.
              <br />
              <strong>Engineered to scale.</strong>
            </span>
          </div>
        </div>
      )}
    </section>
  );
}
function CodeLabel() {
  return <span className="code-label">&lt;/&gt;</span>;
}
function FAQ({ preview = false }: { preview?: boolean }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const items = faqs
    .filter(
      (f) =>
        (category === "All" || f.category === category) &&
        `${f.q} ${f.a}`.toLowerCase().includes(search.toLowerCase()),
    )
    .slice(0, preview ? 4 : undefined);
  return (
    <>
      {!preview && (
        <div className="filter-bar">
          <label className="field">
            Search questions
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <label className="field">
            Category
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {["All", ...new Set(faqs.map((f) => f.category))].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
      )}
      <div className="faq-list">
        {items.map((f) => (
          <details key={f.q}>
            <summary>
              {f.q}
              <span aria-hidden="true">+</span>
            </summary>
            <p>{f.a}</p>
          </details>
        ))}
        {!items.length && (
          <p role="status">
            No matching questions. <a href="/contact">Ask us directly.</a>
          </p>
        )}
      </div>
      {preview && (
        <a className="text-link" href="/faq">
          All frequently asked questions <ArrowUpRight size={16} />
        </a>
      )}
    </>
  );
}
function Process({ compact = false }: { compact?: boolean }) {
  const [active, setActive] = useState(0);
  return (
    <div className="process">
      <div role="tablist" aria-label="Delivery stages" className="process-tabs">
        {stages.map(([title], i) => (
          <button
            key={title}
            id={`stage-${i}`}
            role="tab"
            aria-selected={active === i}
            aria-controls="stage-panel"
            tabIndex={active === i ? 0 : -1}
            onKeyDown={(e) => {
              if (
                [
                  "ArrowDown",
                  "ArrowRight",
                  "ArrowUp",
                  "ArrowLeft",
                  "Home",
                  "End",
                ].includes(e.key)
              ) {
                e.preventDefault();
                const next =
                  e.key === "Home"
                    ? 0
                    : e.key === "End"
                      ? 6
                      : (active +
                          (["ArrowDown", "ArrowRight"].includes(e.key)
                            ? 1
                            : 6)) %
                        7;
                setActive(next);
                document.getElementById(`stage-${next}`)?.focus();
              }
            }}
            onClick={() => setActive(i)}
          >
            <span>{String(i + 1).padStart(2, "0")}</span>
            {title}
            <ArrowUpRight size={16} />
          </button>
        ))}
      </div>
      <div
        id="stage-panel"
        className="process-panel"
        role="tabpanel"
        aria-labelledby={`stage-${active}`}
        tabIndex={0}
      >
        <span className="large-number" aria-hidden="true">
          0{active + 1}
        </span>
        <h3>{stages[active][1]}</h3>
        <p>{stages[active][2]}</p>
        {!compact && (
          <p className="muted">
            Each stage ends with shared decisions and a reviewable outcome.
            Scope and responsibilities are agreed for your engagement.
          </p>
        )}
        <Art
          name={active % 2 === 0 ? "engineering" : "cloud"}
          alt="Layered software components linked through a shared engineering workflow"
        />
      </div>
    </div>
  );
}
function AIShowcase() {
  const [mode, setMode] = useState("Knowledge assistant");
  const [prompt, setPrompt] = useState("");
  const [answer, setAnswer] = useState("");
  return (
    <div className="ai-demo">
      <div>
        <p className="eyebrow">INTERACTIVE SAMPLE · NO LIVE MODEL</p>
        <h3>A clearer path through information.</h3>
        <p>
          This deterministic demonstration uses fictional sample data. It does
          not send your text to an AI provider or make business decisions.
        </p>
        <label className="field">
          Demo workflow
          <select
            value={mode}
            onChange={(e) => {
              setMode(e.target.value);
              setAnswer("");
            }}
          >
            {[
              "Knowledge assistant",
              "Lead qualification",
              "Support triage",
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
        <label className="field">
          Sample question
          <input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            maxLength={200}
            placeholder="Try: How does onboarding work?"
          />
        </label>
        <button
          className="button"
          onClick={() =>
            setAnswer(
              mode === "Knowledge assistant"
                ? "Sample answer: onboarding has three steps—create a workspace, invite collaborators and review access permissions. Source: fictional onboarding guide, section 2."
                : mode === "Lead qualification"
                  ? "Sample routing: a request for a new product goes to discovery review. Budget and decision-maker details still require human confirmation."
                  : "Sample triage: account access questions go to the support queue. No account changes are performed by this demo.",
            )
          }
        >
          <Sparkles size={16} />
          Run sample workflow
        </button>
      </div>
      <div className="demo-output">
        <div className="demo-toolbar">
          <span className="status-dot" />
          WORKFLOW SANDBOX<span>sample.json</span>
        </div>
        <SignatureWorkflow />
        <div className="sample-answer" role="status">
          {answer ||
            "Choose a workflow and run the sample to see how an explicit, bounded response can look."}
        </div>
        <div className="demo-tags">
          <span>Source-aware</span>
          <span>Human reviewed</span>
          <span>Bounded tools</span>
        </div>
      </div>
    </div>
  );
}
function Collection({
  items,
  type,
}: {
  items: ContentRecord[];
  type: "portfolio" | "blog";
}) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const filtered = items.filter(
    (p) =>
      (category === "All" || p.category === category) &&
      `${p.title} ${p.summary}`.toLowerCase().includes(search.toLowerCase()),
  );
  const [page, setPage] = useState(1);
  const pageSize = type === "portfolio" ? 12 : 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );
  return (
    <>
      <div className="filter-bar">
        <label className="field">
          Search {type === "blog" ? "articles" : "concepts"}
          <input
            type="search"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <div className="filter-chips" aria-label="Category filters">
          {[
            "All",
            ...new Set(items.map((p) => p.category || "Engineering")),
          ].map((c) => (
            <button
              className={category === c ? "active" : ""}
              aria-pressed={category === c}
              onClick={() => {
                setCategory(c);
                setPage(1);
              }}
              key={c}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <div className="project-grid">
        {visible.map((p) => (
          <a key={p.id} className="project-card" href={`/${type}/${p.slug}`}>
            {photographForContent(p, type) ? (
              <Photography
                photo={photographForContent(p, type)!}
                sizes="(max-width: 640px) 92vw, (max-width: 1000px) 45vw, 400px"
              />
            ) : (
              <img
                src={p.image || "/images/dashboard.svg"}
                width={800}
                height={600}
                loading="lazy"
                alt={`${p.title} ${type === "portfolio" ? "original concept illustration" : "editorial illustration"}`}
              />
            )}
            <div>
              <span className="eyebrow">
                {type === "portfolio"
                  ? p.is_concept
                    ? "CONCEPT PROJECT · "
                    : "PROJECT · "
                  : ""}
                {p.category}
              </span>
              <h3>
                {p.title}
                <ArrowUpRight size={21} />
              </h3>
              <p>{p.summary}</p>
              {type === "blog" && p.published_at && (
                <time dateTime={p.published_at}>
                  {p.published_at.slice(0, 10)}
                </time>
              )}
              <div className="tags">
                {(type === "portfolio"
                  ? p.technologies || ""
                  : `${Math.max(1, Math.ceil(p.body.split(/\s+/).length / 200))} min read,${p.author}`
                )
                  .split(",")
                  .map((t) => (
                    <span key={t}>{t}</span>
                  ))}
              </div>
              {type === "portfolio" && (
                <span className="project-view">View Project →</span>
              )}
            </div>
          </a>
        ))}
      </div>
      {totalPages > 1 && (
        <nav
          className="button-row collection-pagination"
          aria-label={`${type} pagination`}
        >
          <button
            className="button button-secondary"
            disabled={currentPage === 1}
            onClick={() => setPage(currentPage - 1)}
          >
            Previous
          </button>
          <span role="status">
            Page {currentPage} of {totalPages}
          </span>
          <button
            className="button button-secondary"
            disabled={currentPage === totalPages}
            onClick={() => setPage(currentPage + 1)}
          >
            Next
          </button>
        </nav>
      )}
      {!filtered.length && (
        <p role="status">
          No matching{" "}
          {type === "blog" ? "published articles" : "concept projects"}.
        </p>
      )}
    </>
  );
}
function ServicePage({ slug, data }: { slug: string; data: SiteData }) {
  const service = services.find((s) => s.slug === slug);
  const managed = data.serviceContent.find((s) => s.slug === slug);
  if (!service)
    return managed ? (
      <>
        <Hero
          title={managed.title}
          description={managed.summary}
          eyebrow="SOFTWARE & TECHNOLOGY SERVICES"
        />
        <Section title="How we can help">
          <article className="prose">
            {managed.body
              .replace(/\r\n/g, "\n")
              .split("\n\n")
              .map((paragraph, index) =>
                paragraph.startsWith("## ") ? (
                  <h2 key={index}>{paragraph.slice(3)}</h2>
                ) : (
                  <p key={index}>{paragraph}</p>
                ),
              )}
          </article>
        </Section>
        <ConsultationCTA />
      </>
    ) : (
      <NotFound />
    );
  return (
    <>
      <div className="breadcrumbs">
        <a href="/">Home</a>
        <span>/</span>
        <a href="/services">Services</a>
        <span>/</span>
        <span>{service.title}</span>
      </div>
      <Hero
        title={managed?.title || service.title}
        description={managed?.summary || service.summary}
        eyebrow={service.eyebrow}
        image={service.image}
      />
      <Section eyebrow="THE OPPORTUNITY" title={service.eyebrow}>
        <p className="large-copy">{managed?.body || service.description}</p>
      </Section>
      <Section
        eyebrow="WHAT WE CAN BUILD"
        title="Capabilities with a clear purpose."
      >
        <div className="two-grid">
          {service.capabilities.map((c, i) => (
            <div className="panel" key={c}>
              <span className="eyebrow">0{i + 1}</span>
              <h3>{c}</h3>
              <p>
                Scoped around your requirements, reviewed through delivery and
                documented for handover.
              </p>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Business value, thoughtfully scoped.">
        <div className="two-grid">
          <div className="panel">
            <h3>Potential benefits</h3>
            <ul className="check-list">
              {service.benefits.map((v) => (
                <li key={v}>
                  <Check size={17} />
                  {v}
                </li>
              ))}
            </ul>
          </div>
          <div className="panel">
            <h3>Typical deliverables</h3>
            <ul className="check-list">
              {service.deliverables.map((v) => (
                <li key={v}>
                  <Check size={17} />
                  {v}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
      <Section title="A collaborative path to delivery.">
        <Process compact />
      </Section>
      <Section title="Tools chosen for the job.">
        <div className="technology-pills">
          {service.technologies.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </Section>
      <Section title="A question worth asking.">
        <div className="faq-list">
          <details open>
            <summary>{service.question}</summary>
            <p>{service.answer}</p>
          </details>
          <details>
            <summary>
              What happens before {service.title.toLowerCase()} starts?
            </summary>
            <p>
              We review your goals, existing systems and constraints, then
              define the scope and acceptance criteria. Typical deliverables
              include {service.deliverables.join(", ").toLowerCase()}; the final
              agreement specifies what is included.
            </p>
          </details>
          <details>
            <summary>
              How do you choose the technologies for this service?
            </summary>
            <p>
              We compare your integration requirements, team experience and
              maintenance expectations before selecting tools.{" "}
              {service.technologies.join(", ")} are relevant options, not a
              commitment to use every tool or a claim of official partnership.
            </p>
          </details>
        </div>
      </Section>
      <ServicePurchase slug={slug} data={data} />
      <Section title="Connected expertise.">
        <div className="three-grid">
          {services
            .filter((s) => s.slug !== slug)
            .slice(0, 3)
            .map((s) => (
              <a className="panel" href={`/services/${s.slug}`} key={s.slug}>
                <h3>{s.title}</h3>
                <p>{s.summary}</p>
              </a>
            ))}
        </div>
      </Section>
      <ConsultationCTA />
    </>
  );
}
function Detail({
  item,
  type,
  items,
}: {
  item: ContentRecord;
  type: "blog" | "portfolio";
  items: ContentRecord[];
}) {
  return (
    <>
      <div className="breadcrumbs">
        <a href="/">Home</a>
        <span>/</span>
        <a href={`/${type}`}>{type}</a>
        <span>/</span>
        <span>{item.title}</span>
      </div>
      <Hero
        title={item.title}
        description={item.summary}
        eyebrow={
          type === "portfolio"
            ? item.is_concept
              ? "CONCEPT PROJECT · NOT CLIENT WORK"
              : "PROJECT OVERVIEW"
            : item.category
        }
      />
      <Section>
        {photographForContent(item, type) ? (
          <Photography
            className="detail-image"
            photo={photographForContent(item, type)!}
            sizes="(max-width: 900px) 92vw, 900px"
            eager
          />
        ) : (
          <img
            className="detail-image"
            src={item.image}
            width={800}
            height={600}
            alt={`${item.title} original illustration`}
          />
        )}
        {type === "portfolio" && photographForProject(item) && (
          <p className="muted">
            Illustrative stock photography, not a screenshot of this concept or
            evidence of delivered client work.
          </p>
        )}
        {type === "blog" && (
          <p className="muted">
            {item.author} · {item.published_at?.slice(0, 10)} ·{" "}
            {Math.max(1, Math.ceil(item.body.split(/\s+/).length / 200))} min
            read
          </p>
        )}
        <article className="prose">
          {item.body
            .replace(/\r\n/g, "\n")
            .split("\n\n")
            .map((p, i) =>
              p.startsWith("## ") ? (
                <h2 key={i}>{p.slice(3)}</h2>
              ) : (
                <p key={i}>{p}</p>
              ),
            )}
        </article>
        {!!item.references?.length && (
          <aside className="editorial-references">
            <h2>References and further reading</h2>
            <ul>
              {item.references.map((reference) => (
                <li key={reference.url}>
                  <a
                    href={reference.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {reference.title} (opens in a new tab)
                  </a>
                </li>
              ))}
            </ul>
            <p>
              Vendor capabilities can change. Check the linked documentation for
              your chosen version and deployment.
            </p>
          </aside>
        )}
        {item.serviceSlug && (
          <p>
            <a href={`/services/${item.serviceSlug}`}>
              Explore the related service →
            </a>
            {" · "}
            <a href="/start-project">Discuss your project →</a>
          </p>
        )}
        {type === "portfolio" && (
          <>
            {!!item.is_concept && (
              <p className="notice">
                Illustrative design and architecture only. No client, revenue,
                deployment or performance outcomes are claimed.
              </p>
            )}
            <div className="technology-pills">
              {item.technologies?.split(",").map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            {!!item.gallery?.length && (
              <div className="two-grid" aria-label="Concept project gallery">
                {item.gallery.map((image, i) => (
                  <figure key={`${image.url}-${i}`}>
                    {photographForProject(item) &&
                    /^\/images\/(?:concepts\/[^/]+|dashboard|ai|mobile|engineering|cloud)\.svg$/.test(
                      image.url,
                    ) ? (
                      <Photography
                        photo={photographForProject(item)!}
                        className="art"
                        sizes="(max-width: 640px) 92vw, 45vw"
                      />
                    ) : (
                      <img
                        className="art"
                        src={image.url}
                        alt={image.alt}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                      />
                    )}
                    <figcaption>
                      {photographForProject(item) &&
                      /^\/images\/(?:concepts\/[^/]+|dashboard|ai|mobile|engineering|cloud)\.svg$/.test(
                        image.url,
                      )
                        ? "Illustrative stock photography; not a screenshot or evidence of delivered client work."
                        : image.alt}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )}
          </>
        )}
      </Section>
      <Section
        title={type === "blog" ? "Keep exploring." : "Related concepts."}
      >
        <Collection
          items={items
            .filter((p) => p.id !== item.id)
            .sort(
              (a, b) =>
                Number(b.category === item.category) -
                Number(a.category === item.category),
            )
            .slice(0, 3)}
          type={type}
        />
      </Section>
      <ConsultationCTA />
    </>
  );
}
function Careers({ data }: { data: SiteData }) {
  return <CareersPage data={data} />;
}
function NotFound() {
  return (
    <>
      <Hero
        title={pages["/404"][0]}
        description={pages["/404"][1]}
        eyebrow="404 · PAGE NOT FOUND"
      />
      <Section>
        <Button href="/">Back to Home</Button>
      </Section>
    </>
  );
}
function Unsubscribe() {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Section>
      <p>
        Confirm that you want to stop newsletter updates. This does not remove a
        separate project inquiry.
      </p>
      <button
        className="button"
        disabled={busy}
        onClick={async () => {
          const token = new URLSearchParams(window.location.search).get(
            "token",
          );
          if (!token) {
            setMessage(
              "The private unsubscribe token is missing. Contact us by email for help.",
            );
            return;
          }
          setBusy(true);
          try {
            const result = await request("/api/newsletter/unsubscribe", {
              token,
            });
            setMessage(String(result.message));
          } catch (error) {
            setMessage((error as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        {busy ? "Processing…" : "Confirm unsubscribe"}
      </button>
      <p role="status">{message}</p>
      <a href={`mailto:${business.email}`}>
        Contact us about your subscription
      </a>
    </Section>
  );
}
function PublicPage({ data }: { data: SiteData }) {
  const path = data.path;
  if (
    [
      "/cart",
      "/checkout",
      "/checkout/success",
      "/checkout/cancel",
      "/order-status",
    ].includes(path)
  )
    return (
      <>
        <Hero
          title={pageCopy(path, data.paymentsEnabled)[0]}
          description={pageCopy(path, data.paymentsEnabled)[1]}
        />
        <GuestCommercePage data={data} />
      </>
    );
  if (path === "/") return <PremiumHome data={data} />;
  if (path === "/pricing" || path.startsWith("/pricing/"))
    return (
      <>
        <PackagePage
          slug={path.split("/")[2] || ""}
          records={data.pricing}
          paymentsEnabled={data.paymentsEnabled}
        />
        <GuestCatalog data={data} />
      </>
    );
  if (path.startsWith("/services/"))
    return <ServicePage slug={path.split("/")[2]} data={data} />;
  if (path.startsWith("/blog/") || path.startsWith("/portfolio/")) {
    const type = path.startsWith("/blog/") ? "blog" : "portfolio";
    const items = type === "blog" ? data.posts : data.projects;
    const item = items.find((p) => p.slug === path.split("/")[2]);
    return item ? (
      <Detail item={item} type={type} items={items} />
    ) : (
      <NotFound />
    );
  }
  if (!pages[path]) return <NotFound />;
  if (path === "/404") return <NotFound />;
  const [title, description] = pages[path];
  return (
    <>
      <Hero
        title={
          path === "/contact" ? "LET’S BUILD\nSOMETHING\nEXTRAORDINARY." : title
        }
        description={description}
        eyebrow={path.slice(1).replaceAll("-", " ").toUpperCase()}
      />
      {path === "/newsletter/unsubscribe" && <Unsubscribe />}
      {path === "/gdpr-compliance" ? (
        <GDPRCompliance />
      ) : path === "/payment-policy" ? (
        <PaymentPolicy />
      ) : path === "/cancellation-policy" ? (
        <CancellationPolicy />
      ) : path === "/chargeback-dispute-policy" ? (
        <ChargebackDisputePolicy />
      ) : (
        policySections[path] && <PolicyPage path={path} />
      )}
      {path === "/services" && (
        <Section>
          <PremiumServiceGrid />
          {!!data.serviceContent.filter(
            (entry) => !services.some((service) => service.slug === entry.slug),
          ).length && (
            <>
              <h2>Additional capabilities</h2>
              <div className="three-grid">
                {data.serviceContent
                  .filter(
                    (entry) =>
                      !services.some((service) => service.slug === entry.slug),
                  )
                  .map((entry) => (
                    <a
                      key={entry.id}
                      className="panel"
                      href={`/services/${entry.slug}`}
                    >
                      <h3>{entry.title}</h3>
                      <p>{entry.summary}</p>
                      <span className="text-link">
                        Explore service <ArrowUpRight size={16} />
                      </span>
                    </a>
                  ))}
              </div>
            </>
          )}
        </Section>
      )}
      {path === "/about" && (
        <>
          <Section title="From bold ideas to intelligent digital products.">
            <div className="two-grid">
              <div>
                <p className="large-copy">
                  {business.name} provides software development, AI and digital
                  services for businesses building their next chapter.
                </p>
                <p>
                  Our approach connects product thinking, design and
                  engineering. We prioritize clear scope, practical technology
                  decisions and transparent collaboration over unverified
                  claims.
                </p>
              </div>
              <figure>
                <img
                  className="art"
                  src="/images/workspace.webp"
                  alt="Illustrative stock corporate workspace with collaborative desks and technology equipment; not CodesBoxs premises"
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="image-disclosure">
                  Illustrative stock workspace. Not our office or employees.
                </figcaption>
              </figure>
            </div>
          </Section>
          <Section title="Business identity and contact">
            <BusinessDetails />
          </Section>
          <Section title="What guides the work.">
            <div className="three-grid">
              {[
                [
                  "Mission",
                  "Help ambitious businesses turn useful ideas into maintainable digital products.",
                ],
                [
                  "Vision",
                  "Make intelligent technology more understandable, purposeful and accessible to the organizations using it.",
                ],
                [
                  "Values",
                  "Clarity, craft, accountability and curiosity guide how decisions are made and reviewed.",
                ],
              ].map(([h, p]) => (
                <div className="panel" key={h}>
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </Section>
          <Section title="Engineering philosophy and quality standards.">
            <p className="large-copy">
              Start with the problem. Make trade-offs explicit. Build in
              reviewable increments. Test critical journeys. Document what the
              next person needs.
            </p>
            <p>
              Technology expertise spans web, mobile, APIs, cloud and AI
              workflows. Project-specific security and quality requirements are
              agreed during discovery.
            </p>
          </Section>
          <Section title="People, truthfully represented.">
            <p className="notice">
              Verified leadership names, biographies and team photography have
              not been supplied. No invented profiles are published.
            </p>
          </Section>
        </>
      )}
      {(path === "/ai-solutions" || path === "/solutions") && (
        <>
          <Section>
            <AIShowcase />
          </Section>
          <Section title="A toolkit for practical intelligence.">
            <div className="two-grid">
              {[
                [
                  "AI chatbots",
                  "Conversation interfaces grounded in approved knowledge and escalation paths.",
                ],
                [
                  "Autonomous AI agents",
                  "Bounded tool use with deliberate permissions and human approval for consequential actions.",
                ],
                [
                  "LLM applications",
                  "Model-powered product features with explicit cost, latency and evaluation constraints.",
                ],
                [
                  "RAG systems",
                  "Retrieval pipelines connecting model responses to relevant, authorized source material.",
                ],
                [
                  "Business automation",
                  "Structured handoffs that reduce repetitive work while preserving traceability.",
                ],
                [
                  "AI customer support",
                  "Assistance for triage, drafting and knowledge lookup—not unreviewed account changes.",
                ],
                [
                  "AI lead qualification",
                  "Organize supplied lead information for review without pretending to know missing facts.",
                ],
                [
                  "Workflow integrations",
                  "Connect business tools through authenticated APIs and observable execution.",
                ],
                [
                  "AI-powered SaaS",
                  "Tenant-aware AI features with scoped data access and product administration.",
                ],
                [
                  "Custom AI integrations",
                  "Evaluate model/provider choices against your requirements and risk boundaries.",
                ],
              ].map(([h, p]) => (
                <div className="panel" key={h}>
                  <Sparkles size={22} />
                  <h3>{h}</h3>
                  <p>{p}</p>
                </div>
              ))}
            </div>
          </Section>
        </>
      )}
      {path === "/portfolio" && (
        <Section>
          <div className="portfolio-intro">
            <h2>Twelve disciplines. One considered approach.</h2>
            <p>
              Explore original concept projects across websites, software, AI,
              automation and brand design. These demonstrations explain how we
              think about product requirements and engineering boundaries. They
              are not completed client engagements, live products or evidence of
              commercial results.
            </p>
            <p>
              Every engagement starts with discovery and a written scope, then
              moves through design, implementation, review and documented
              handover. Select a category to explore the relevant approach.
            </p>
          </div>
          <Collection items={data.projects} type="portfolio" />
          <ConsultationCTA />
        </Section>
      )}
      {path === "/blog" && (
        <Section>
          <Collection items={data.posts} type="blog" />
        </Section>
      )}
      {path === "/industries" && (
        <Section>
          <div className="two-grid">
            {industries.map(([h, p]) => (
              <div className="panel" key={h}>
                <h2>{h}</h2>
                <p>{p}</p>
                <a className="text-link" href="/start-project">
                  Discuss your workflow <ArrowUpRight size={16} />
                </a>
              </div>
            ))}
          </div>
          <p className="notice">
            These are potential support areas, not claims of previous industry
            clients or compliance certification.
          </p>
        </Section>
      )}
      {path === "/process" && (
        <Section>
          <SignatureProcess />
        </Section>
      )}
      {path === "/technologies" && (
        <Section>
          <div className="two-grid">
            {Object.entries({
              Frontend: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
              Backend: ["Node.js", "Python", "REST APIs", "GraphQL"],
              Databases: ["PostgreSQL", "MySQL", "MongoDB", "Cloudflare D1"],
              Cloud: ["Cloudflare", "AWS", "Docker"],
              AI: [
                "OpenAI-compatible APIs",
                "LLMs",
                "RAG",
                "AI agents",
                "Automation",
              ],
              Mobile: ["React Native", "Flutter"],
            }).map(([category, tools]) => (
              <div className="panel" key={category}>
                <h2>{category}</h2>
                <div className="technology-pills">
                  {tools.map((t) => (
                    <span key={t}>
                      <CodeLabel />
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <p className="notice">
            Technology names describe capabilities and options, not official
            partnerships or certifications. This website’s backend runs on
            Cloudflare Workers, not a traditional Node server.
          </p>
        </Section>
      )}
      {path === "/engagement-models" && (
        <Section>
          <div className="two-grid">
            {engagementModels.map(([h, sub, p]) => (
              <div className="panel" key={h}>
                <p className="eyebrow">{sub}</p>
                <h2>{h}</h2>
                <p>{p}</p>
                <Button secondary href="/start-project">
                  Discuss this model
                </Button>
              </div>
            ))}
          </div>
          <p>
            No guaranteed prices, staffing availability or timelines are
            implied. Terms are agreed after discovery.
          </p>
        </Section>
      )}
      {path === "/faq" && (
        <Section>
          <FAQ />
        </Section>
      )}
      {path === "/careers" && <Careers data={data} />}
      {path === "/newsletter/confirm" && <NewsletterConfirm />}
      {(path === "/careers/apply" ||
        path === "/careers/application-status") && <CareersPage data={data} />}
      {path === "/contact" && (
        <Section>
          <div className="contact-layout">
            <aside>
              <h2>A useful conversation starts here.</h2>
              <p>
                Tell us about the problem, the people it affects and what
                success could look like.
              </p>
              <BusinessDetails />
              <a className="contact-email" href={`mailto:${business.email}`}>
                {business.email}
              </a>
              <Button secondary href={business.booking}>
                Book a Free Consultation
              </Button>
              <p className="muted">
                Response times and project availability are discussed directly;
                no unapproved service-level promise is made.
              </p>
            </aside>
            <div>
              {data.settings.contact_note && (
                <p className="notice">{data.settings.contact_note}</p>
              )}
              <ContactForm data={data} />
            </div>
          </div>
        </Section>
      )}
      {path === "/start-project" && (
        <Section>
          <ProjectForm data={data} />
        </Section>
      )}
      {path === "/thank-you" && (
        <Section>
          <p>
            This page does not verify a submission. A successful form response
            includes your stored record reference. If you did not receive that
            response, contact us before assuming your inquiry was received.
          </p>
          <Button href="/contact">Contact Us</Button>
        </Section>
      )}
      {![
        "/contact",
        "/start-project",
        "/thank-you",
        ...Object.keys(policySections),
      ].includes(path) && <ConsultationCTA />}
    </>
  );
}
export function App({ data }: { data: SiteData }) {
  return (
    <ErrorBoundary>
      <Header announcement={data.settings.announcement} path={data.path} />
      <main
        id="main"
        className={`signature-page page-${data.path.split("/")[1] || "home"}`}
      >
        <PublicPage data={data} />
      </main>
      <PremiumFooter data={data} />
    </ErrorBoundary>
  );
}
