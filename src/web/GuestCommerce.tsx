import { useEffect, useState, type FormEvent } from "react";
import { services, type SiteData } from "../shared/content";
import { displayCurrencies, type DisplayCurrency } from "../shared/currency";
import {
  selectionSchema,
  type Selection,
  type CartItem,
} from "../shared/guest-commerce";
import { formatMinorAmount } from "../shared/pricing";
import {
  checkoutHref,
  countryCodes,
  isPayablePackage,
  packageFeatures,
  payablePackageForService,
} from "../shared/checkout";
import { StartingPrice } from "./StartingPrice";
import { Section, Turnstile } from "./components";
import { request } from "./forms";
import { CurrencySelector, useDisplayCurrency } from "./DisplayCurrency";
import {
  servicePricing,
  serviceStartingPrice,
} from "../shared/service-pricing";

type Package = {
  id: string;
  title: string;
  service_slug: string;
  description: string;
  features_json: string;
  amount_minor: number | null;
  currency: string;
  displayMinor: number | null;
  displayCurrency: string;
  billing: string;
  billing_interval: string;
  delivery: string;
  exclusions: string;
};
type Catalog = {
  packages: Package[];
  rateUpdatedAt: number | null;
  rateStale: boolean;
  conversionAvailable: boolean;
  paymentEnabled?: boolean;
  notice: string;
};
type OrderStatus = {
  status?: string;
  message?: string;
  paid?: boolean;
  amount_minor?: number;
  currency?: string;
  items?: string[];
  request_type?: string;
};

const storageKey = "codesboxs-service-selection-v1";
function readSelection(): Selection {
  try {
    const parsed = selectionSchema.safeParse(
      JSON.parse(sessionStorage.getItem(storageKey) || "[]"),
    );
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}
function writeSelection(value: Selection) {
  sessionStorage.setItem(storageKey, JSON.stringify(value));
}

/** Private online-order reference kept in this tab only (survives the hosted checkout round trip). */
const paymentRefKey = "cb_online_order";
type PaymentRef = {
  id: string;
  accessKey: string;
  /** Trusted hosted-payment URL returned by our server, for resuming an unpaid order. */
  checkoutUrl?: string;
  /** Local path to start a fresh checkout for the same selection. */
  retry?: string;
};
/** Same shape the server's trustedCheckoutUrl() issues: https://<host>/pay/<uuid>. */
const trustedResume =
  /^https:\/\/[a-z0-9.-]+\/pay\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
function readPaymentRef(): PaymentRef | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(paymentRefKey) || "null");
    if (
      !value ||
      !/^[a-f0-9]{64}$/.test(value.id) ||
      !/^[a-f0-9]{64}$/.test(value.accessKey)
    )
      return null;
    return {
      id: value.id,
      accessKey: value.accessKey,
      checkoutUrl:
        typeof value.checkoutUrl === "string" &&
        trustedResume.test(value.checkoutUrl)
          ? value.checkoutUrl
          : undefined,
      retry:
        typeof value.retry === "string" && value.retry.startsWith("/checkout")
          ? value.retry
          : undefined,
    };
  } catch {
    return null;
  }
}
function writePaymentRef(value: PaymentRef) {
  sessionStorage.setItem(paymentRefKey, JSON.stringify(value));
}
function addToQuote(service: string, packageId?: string) {
  const current = readSelection();
  if (!current.some((s) => s.service === service && s.packageId === packageId))
    current.push({ service, packageId, quantity: 1 });
  writeSelection(current.slice(0, 10));
  window.location.assign("/cart");
}

let countryOptions: { code: string; name: string }[] | null = null;
function countries() {
  if (countryOptions) return countryOptions;
  let names: Intl.DisplayNames | null = null;
  try {
    names = new Intl.DisplayNames(["en"], { type: "region" });
  } catch {
    names = null;
  }
  countryOptions = countryCodes
    .map((code) => ({ code, name: names?.of(code) || code }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return countryOptions;
}

function PolicyLinks() {
  return (
    <p className="checkout-policies">
      <a href="/terms-of-service">Terms of Service</a> ·{" "}
      <a href="/payment-policy">Payment Policy</a> ·{" "}
      <a href="/refund-policy">Refund Policy</a> ·{" "}
      <a href="/cancellation-policy">Cancellation Policy</a> ·{" "}
      <a href="/service-delivery-policy">Service Delivery Policy</a> ·{" "}
      <a href="/privacy-policy">Privacy Policy</a>
    </p>
  );
}

/** Fixed USD amount, with an optional display-currency estimate beside it. */
function PackagePrice({ record }: { record: Record<string, unknown> }) {
  const amount = Number(record.amount_minor);
  const currency = String(record.currency);
  return currency === "USD" ? (
    <StartingPrice usdMinor={amount} />
  ) : (
    <>{formatMinorAmount(amount, currency)}</>
  );
}

/** Package card for a service with an approved, payable package. */
function PackageOffer({
  record,
  serviceSlug,
}: {
  record: Record<string, unknown>;
  serviceSlug: string;
}) {
  const id = String(record.id);
  return (
    <div className="panel checkout-offer">
      <p className="eyebrow">Fixed-price package</p>
      <h3>{String(record.title)}</h3>
      <p>{String(record.description)}</p>
      <p className="service-price">
        <strong>
          <PackagePrice record={record} />
        </strong>{" "}
        <span>
          {String(record.currency)} · one-time · paid in full at checkout
        </span>
      </p>
      <h4>What’s included</h4>
      <ul>
        {packageFeatures(record).map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
      <dl className="package-terms">
        <div>
          <dt>Estimated delivery</dt>
          <dd>{String(record.delivery)}</dd>
        </div>
        {String(record.revisions || "") && (
          <div>
            <dt>Revisions</dt>
            <dd>{String(record.revisions)}</dd>
          </div>
        )}
        {String(record.exclusions || "") && (
          <div>
            <dt>Not included</dt>
            <dd>{String(record.exclusions)}</dd>
          </div>
        )}
        {String(record.disclosures || "") && (
          <div>
            <dt>Terms</dt>
            <dd>{String(record.disclosures)}</dd>
          </div>
        )}
      </dl>
      <div className="button-row">
        <a className="button" href={checkoutHref(id)}>
          Buy Now
        </a>
        <button
          type="button"
          className="button button-secondary"
          onClick={() => addToQuote(serviceSlug)}
        >
          Request a written quote
        </button>
      </div>
      <PolicyLinks />
    </div>
  );
}

export function ServicePurchase({
  slug,
  data,
}: {
  slug: string;
  data?: SiteData;
}) {
  const terms = servicePricing[slug];
  const offer = data?.paymentsEnabled
    ? payablePackageForService(data.pricing, slug)
    : undefined;
  if (offer)
    return (
      <Section title="Pricing and purchase">
        <CurrencySelector />
        <PackageOffer record={offer} serviceSlug={slug} />
      </Section>
    );
  return (
    <Section title="Scope, pricing and delivery">
      <div className="panel">
        <CurrencySelector />
        {serviceStartingPrice(slug) !== null && (
          <p className="service-price">
            <strong>
              Starting from{" "}
              <StartingPrice usdMinor={serviceStartingPrice(slug)!} />
            </strong>
          </p>
        )}
        <p>
          This service is priced by written quotation. The final price for your
          scope, delivery estimate and revision rounds are confirmed in the
          quote before any payment. Taxes and third-party costs (such as
          domains, hosting or licences) are itemized separately.
        </p>
        <p>Delivery estimate: {terms?.delivery}</p>
        <h3>Proposed deliverables for scope review</h3>
        <ul>
          {terms?.deliverables.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <div className="button-row">
          <button className="button" onClick={() => addToQuote(slug)}>
            Request a quote
          </button>
          <a className="button button-secondary" href="/pricing">
            View fixed-price packages
          </a>
        </div>
        <PolicyLinks />
      </div>
    </Section>
  );
}

export function GuestCatalog({ data }: { data?: SiteData }) {
  const [currency, setCurrency] = useDisplayCurrency();
  const [catalog, setCatalog] = useState<Catalog | null>(null),
    [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    request(`/api/guest/catalog?currency=${currency}`, undefined, "GET")
      .then((d) => {
        if (active) {
          setCatalog(d as unknown as Catalog);
          setError("");
        }
      })
      .catch(() => {
        if (active)
          setError(
            "Pricing or conversions are temporarily unavailable. Request a written quote.",
          );
      });
    return () => {
      active = false;
    };
  }, [currency]);
  const online = catalog ? !!catalog.paymentEnabled : !!data?.paymentsEnabled;
  return (
    <Section title="All services and packages">
      <label className="field">
        Display currency
        <select
          value={currency}
          onChange={(e) => setCurrency(e.target.value as DisplayCurrency)}
        >
          {displayCurrencies.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      {error && <p role="alert">{error}</p>}
      {catalog?.notice && <p>{catalog.notice}</p>}
      {catalog?.rateUpdatedAt && currency !== "USD" && (
        <p>
          Rates updated: {new Date(catalog.rateUpdatedAt * 1000).toISOString()}
          {catalog.rateStale
            ? " — cached rates; refresh temporarily unavailable"
            : ""}
          .{" "}
          <a
            href="https://www.exchangerate-api.com"
            rel="noopener noreferrer"
            target="_blank"
          >
            Rates By ExchangeRate-API
          </a>
          .
        </p>
      )}
      <div className="three-grid">
        {catalog?.packages.map((p) => {
          const payable =
            online &&
            p.billing === "one_time" &&
            p.amount_minor !== null &&
            !!p.service_slug;
          return (
            <article className="panel" key={p.id}>
              <h3>{p.title}</h3>
              <p>{p.description}</p>
              <strong>
                {p.amount_minor === null || p.billing === "quote"
                  ? "Custom quotation"
                  : p.displayCurrency === p.currency || p.displayMinor === null
                    ? `${formatMinorAmount(p.amount_minor, p.currency)} ${p.currency}`
                    : `≈ ${formatMinorAmount(p.displayMinor, p.displayCurrency)} (estimate) · charged as ${formatMinorAmount(p.amount_minor, p.currency)} ${p.currency}`}
              </strong>
              <p>
                {p.billing === "recurring"
                  ? `Recurring: ${p.billing_interval}`
                  : p.billing === "quote"
                    ? "Fees agreed in writing"
                    : online
                      ? "One-time · paid in full at checkout"
                      : "One-time · price is final, no tax added · paid by invoice before work starts"}
              </p>
              <ul>
                {(JSON.parse(p.features_json) as string[]).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p>Estimated delivery: {p.delivery}</p>
              <p>Not included: {p.exclusions}</p>
              {payable ? (
                <a className="button" href={checkoutHref(p.id)}>
                  Buy Now
                </a>
              ) : (
                p.service_slug && (
                  <button
                    className="button"
                    onClick={() => addToQuote(p.service_slug, p.id)}
                  >
                    Request invoice
                  </button>
                )
              )}
            </article>
          );
        })}
      </div>
      <h3 className="catalog-subtitle">Services priced by quotation</h3>
      <div className="three-grid">
        {services
          .filter(
            (s) => !online || !payablePackageForService(data?.pricing, s.slug),
          )
          .map((s) => (
            <article className="panel" key={s.slug}>
              <h3>
                <a href={`/services/${s.slug}`}>{s.title}</a>
              </h3>
              <p>{s.summary}</p>
              <p>
                {serviceStartingPrice(s.slug) !== null ? (
                  <>
                    Starting from{" "}
                    <StartingPrice usdMinor={serviceStartingPrice(s.slug)!} />
                  </>
                ) : (
                  "Custom quotation"
                )}{" "}
                · final price confirmed in your written quote.
              </p>
              <button
                className="button button-secondary"
                onClick={() => addToQuote(s.slug)}
              >
                Request quote
              </button>
            </article>
          ))}
      </div>
    </Section>
  );
}

const paidStates = ["paid", "partially_refunded", "refunded"];
const openStates = ["pending", "checkout_created"];

/** Confirmation / failure / cancellation view. Status comes only from the verified order record. */
function PaymentResult({ cancelled }: { cancelled: boolean }) {
  const [ref, setRef] = useState<PaymentRef | null>(null),
    [ready, setReady] = useState(false),
    [status, setStatus] = useState<OrderStatus | null>(null),
    [checking, setChecking] = useState(false),
    [gaveUp, setGaveUp] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setRef(readPaymentRef());
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (!ref) return;
    let active = true;
    let timer = 0;
    // Gentle back-off keeps well inside the status endpoint's rate limit.
    const delays = [0, 3000, 5000, 8000, 12000, 20000];
    const check = async (attempt: number) => {
      setChecking(true);
      try {
        const result = (await request("/api/guest/status", {
          id: ref.id,
          accessKey: ref.accessKey,
        })) as OrderStatus;
        if (!active) return;
        setStatus(result);
        setError("");
        if (paidStates.includes(String(result.status))) {
          writeSelection([]);
          return;
        }
        if (!openStates.includes(String(result.status)) || cancelled) return;
        if (attempt + 1 < delays.length)
          timer = window.setTimeout(
            () => void check(attempt + 1),
            delays[attempt + 1],
          );
        else setGaveUp(true);
      } catch (e) {
        if (active) setError((e as Error).message);
      } finally {
        if (active) setChecking(false);
      }
    };
    void check(0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [ref, cancelled]);
  const retry = () => {
    sessionStorage.removeItem(paymentRefKey);
    window.location.assign(ref?.retry || "/checkout");
  };
  if (!ready) return <p role="status">Loading your order…</p>;
  if (!ref)
    return (
      <div className="panel checkout-result">
        <p>
          We couldn’t find order details in this browser tab. If you completed a
          payment, use your order reference and private access key on the{" "}
          <a href="/order-status">order status page</a>, or email{" "}
          <a href="mailto:support@codesboxs.com">support@codesboxs.com</a>. This
          page’s address alone never confirms a payment.
        </p>
        <a className="button" href="/pricing">
          Browse packages
        </a>
      </div>
    );
  const state = String(status?.status || "");
  const amount =
    typeof status?.amount_minor === "number" && status.currency
      ? `${formatMinorAmount(status.amount_minor, status.currency)} ${status.currency}`
      : null;
  const details = (
    <dl className="order-reference">
      {!!status?.items?.length && (
        <div>
          <dt>Order</dt>
          <dd>{status.items.join("; ")}</dd>
        </div>
      )}
      {amount && (
        <div>
          <dt>Amount</dt>
          <dd>{amount}</dd>
        </div>
      )}
      <div>
        <dt>Order reference</dt>
        <dd>
          <code>{ref.id}</code>
        </dd>
      </div>
      <div>
        <dt>Private access key</dt>
        <dd>
          <code>{ref.accessKey}</code>
        </dd>
      </div>
    </dl>
  );
  const keyNote = (
    <p>
      Save the order reference and private access key. The access key is shown
      only in this browser and lets you check this order at{" "}
      <a href="/order-status">/order-status</a>.
    </p>
  );
  if (paidStates.includes(state))
    return (
      <div className="panel checkout-result result-paid" role="status">
        <p className="eyebrow">Payment confirmed</p>
        <h2>Thank you — your order is confirmed.</h2>
        <p>
          Your payment has been verified with our payment processor.{" "}
          {status?.message}
        </p>
        {details}
        {keyNote}
        <h3>What happens next</h3>
        <ol>
          <li>
            We contact you at the email address you provided to confirm the
            scope, your contact person and the content or access we need.
          </li>
          <li>
            Work starts once we have what we need; the estimated delivery time
            is shown on your package.
          </li>
          <li>
            For help, email{" "}
            <a href="mailto:support@codesboxs.com">support@codesboxs.com</a> and
            quote your order reference.
          </li>
        </ol>
        <PolicyLinks />
      </div>
    );
  if (state === "failed")
    return (
      <div className="panel checkout-result result-failed" role="alert">
        <p className="eyebrow">Payment failed</p>
        <h2>Your payment did not go through.</h2>
        <p>
          No payment was recorded for this order and work has not started. You
          can try again with the same or a different payment method.
        </p>
        {details}
        <div className="button-row">
          <button type="button" className="button" onClick={retry}>
            Try again
          </button>
          <a className="button button-secondary" href="/contact">
            Contact support
          </a>
        </div>
      </div>
    );
  if (state === "cancelled")
    return (
      <div className="panel checkout-result result-failed" role="status">
        <p className="eyebrow">Checkout closed</p>
        <h2>This checkout was cancelled or has expired.</h2>
        <p>No payment was recorded for this order.</p>
        {details}
        <div className="button-row">
          <button type="button" className="button" onClick={retry}>
            Start a new checkout
          </button>
          <a className="button button-secondary" href="/pricing">
            Browse packages
          </a>
        </div>
      </div>
    );
  return (
    <div className="panel checkout-result" role="status" aria-live="polite">
      <p className="eyebrow">
        {cancelled ? "Payment not completed" : "Confirming payment"}
      </p>
      <h2>
        {cancelled
          ? "You left the secure payment page before paying."
          : checking || !status
            ? "Confirming your payment with the payment processor…"
            : "We haven’t received payment confirmation yet."}
      </h2>
      <p>
        {cancelled
          ? "No payment has been recorded for this order. You can return to the secure payment page to finish paying."
          : gaveUp
            ? "If you completed payment, confirmation usually arrives within a few minutes. Check again shortly. If you did not finish paying, return to the secure payment page."
            : "This usually takes a few seconds. Please keep this page open."}
      </p>
      {details}
      {keyNote}
      <div className="button-row">
        {ref.checkoutUrl && openStates.includes(state) && (
          <a className="button" href={ref.checkoutUrl}>
            Return to secure payment
          </a>
        )}
        <button
          type="button"
          className="button button-secondary"
          disabled={checking}
          onClick={() => {
            setGaveUp(false);
            setRef({ ...ref });
          }}
        >
          {checking ? "Checking…" : "Check payment status"}
        </button>
      </div>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function StatusLookup() {
  const [status, setStatus] = useState<OrderStatus | null>(null),
    [error, setError] = useState("");
  return (
    <>
      <form
        className="form-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          const f = new FormData(e.currentTarget);
          try {
            setStatus(
              (await request("/api/guest/status", {
                id: f.get("reference"),
                accessKey: f.get("accessKey"),
              })) as OrderStatus,
            );
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      >
        <label className="field">
          Order or request reference
          <input name="reference" required maxLength={64} autoComplete="off" />
        </label>
        <label className="field">
          Private access key
          <input
            name="accessKey"
            type="password"
            required
            maxLength={64}
            autoComplete="off"
          />
        </label>
        <button className="button">Check status</button>
      </form>
      {error && <p role="alert">{error}</p>}
      {status && (
        <div role="status" className="panel">
          <p>Status: {String(status.status)}</p>
          {typeof status.amount_minor === "number" && status.currency && (
            <p>
              Amount: {formatMinorAmount(status.amount_minor, status.currency)}{" "}
              {status.currency}
            </p>
          )}
          <p>{String(status.message)}</p>
        </div>
      )}
    </>
  );
}

type ServerCart = { id: string; key: string; items: CartItem[] };

function OrderSummary({
  items,
  records,
}: {
  items: CartItem[];
  records: Record<string, unknown>[];
}) {
  const payable = items.every((i) => i.amountMinor !== null);
  const currency = items[0]?.currency || "USD";
  const total = payable
    ? items.reduce((sum, i) => sum + (i.amountMinor || 0) * i.quantity, 0)
    : null;
  return (
    <aside className="panel order-summary" aria-label="Order summary">
      <h2>Order summary</h2>
      {items.map((item) => {
        const record = records.find((r) => r.id === item.packageId);
        return (
          <div className="summary-item" key={item.service + item.packageId}>
            <h3>{item.title}</h3>
            <p>
              {item.amountMinor === null
                ? "Priced by written quotation"
                : `${formatMinorAmount(item.amountMinor, item.currency)} ${item.currency}`}
              {item.quantity > 1 ? ` × ${item.quantity}` : ""} ·{" "}
              {item.billing === "one_time" ? "one-time" : item.billing}
            </p>
            {record && (
              <ul>
                {packageFeatures(record).map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
            )}
            <p className="summary-meta">Estimated delivery: {item.delivery}</p>
          </div>
        );
      })}
      {total !== null && (
        <dl className="summary-totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{formatMinorAmount(total, currency)}</dd>
          </div>
          <div>
            <dt>Tax</dt>
            <dd>No tax added</dd>
          </div>
          <div className="summary-total">
            <dt>Total due today</dt>
            <dd>
              {formatMinorAmount(total, currency)} {currency}
            </dd>
          </div>
        </dl>
      )}
      {total !== null && currency === "USD" && (
        <p className="summary-meta">
          The price shown is the total charged, in USD. Your card issuer or
          payment provider may apply its own currency conversion or
          foreign-transaction fees.{" "}
          <span className="summary-estimate">
            Display estimate: <StartingPrice usdMinor={total} />
          </span>
        </p>
      )}
    </aside>
  );
}

function PaymentForm({
  data,
  cart,
  mode,
  onError,
}: {
  data: SiteData;
  cart: ServerCart;
  mode?: string;
  onError: (message: string) => void;
}) {
  const [token, setToken] = useState(""),
    [busy, setBusy] = useState<"" | "creating" | "redirecting">("");
  const total = cart.items.reduce(
    (sum, i) => sum + (i.amountMinor || 0) * i.quantity,
    0,
  );
  const currency = cart.items[0]?.currency || "USD";
  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const f = new FormData(form);
    setBusy("creating");
    onError("");
    try {
      // The server re-prices the stored cart; no amount is sent from the browser.
      const r = await request("/api/checkout", {
        cartId: cart.id,
        cartKey: cart.key,
        name: f.get("name"),
        email: f.get("email"),
        company: f.get("company") || "",
        billing: {
          line1: f.get("line1"),
          line2: f.get("line2") || "",
          city: f.get("city"),
          region: f.get("region") || "",
          postalCode: f.get("postalCode") || "",
          country: f.get("country"),
        },
        requirements: f.get("requirements") || "",
        consent: f.get("consent") === "on",
        turnstileToken: token,
        website: f.get("website") || "",
      });
      if (typeof r.orderId !== "string" || typeof r.accessKey !== "string")
        throw new Error("Checkout could not be started. Contact support.");
      const trusted =
        typeof r.checkoutUrl === "string" &&
        r.checkoutUrl.startsWith("https://")
          ? r.checkoutUrl
          : undefined;
      const first = cart.items[0];
      writePaymentRef({
        id: r.orderId,
        accessKey: r.accessKey,
        checkoutUrl: trusted,
        retry:
          cart.items.length === 1 && first?.packageId
            ? checkoutHref(first.packageId)
            : "/checkout",
      });
      setBusy("redirecting");
      window.location.assign(
        r.paid === true || !trusted ? "/checkout/success" : trusted,
      );
    } catch (error) {
      onError((error as Error).message);
      setBusy("");
      setToken("");
      form.dispatchEvent(new Event("security-reset"));
    }
  };
  return (
    <form className="form-panel checkout-form" onSubmit={submit}>
      {mode === "sandbox" && (
        <p className="sandbox-banner" role="note">
          Test mode — sandbox payment processor. No real charge is made and no
          order is fulfilled.
        </p>
      )}
      <fieldset>
        <legend>1. Your details</legend>
        <label className="field">
          Full name
          <input
            name="name"
            required
            minLength={2}
            maxLength={100}
            autoComplete="name"
          />
        </label>
        <label className="field">
          Email address
          <input
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </label>
        <label className="field">
          Company (optional)
          <input name="company" maxLength={150} autoComplete="organization" />
        </label>
      </fieldset>
      <fieldset>
        <legend>2. Billing address</legend>
        <label className="field">
          Address line 1
          <input
            name="line1"
            required
            minLength={3}
            maxLength={200}
            autoComplete="billing address-line1"
          />
        </label>
        <label className="field">
          Address line 2 (optional)
          <input
            name="line2"
            maxLength={200}
            autoComplete="billing address-line2"
          />
        </label>
        <div className="field-pair">
          <label className="field">
            City
            <input
              name="city"
              required
              minLength={2}
              maxLength={100}
              autoComplete="billing address-level2"
            />
          </label>
          <label className="field">
            State / province (optional)
            <input
              name="region"
              maxLength={100}
              autoComplete="billing address-level1"
            />
          </label>
        </div>
        <div className="field-pair">
          <label className="field">
            Postal code (optional)
            <input
              name="postalCode"
              maxLength={20}
              pattern="[A-Za-z0-9 \-]*"
              autoComplete="billing postal-code"
            />
          </label>
          <label className="field">
            Country
            <select
              name="country"
              required
              defaultValue=""
              autoComplete="billing country"
            >
              <option value="" disabled>
                Select country
              </option>
              {countries().map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend>3. Project requirements (optional)</legend>
        <label className="field">
          Anything we should know before we start?
          <textarea
            name="requirements"
            maxLength={4000}
            rows={4}
            placeholder="Goals, links, preferred timeline or questions. Do not include passwords or card details."
          />
        </label>
      </fieldset>
      <label className="honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <fieldset>
        <legend>4. Review and pay</legend>
        <label className="checkout-consent">
          <input name="consent" type="checkbox" required /> I agree to the{" "}
          <a href="/terms-of-service" target="_blank">
            Terms of Service
          </a>
          ,{" "}
          <a href="/payment-policy" target="_blank">
            Payment Policy
          </a>
          ,{" "}
          <a href="/refund-policy" target="_blank">
            Refund Policy
          </a>{" "}
          and{" "}
          <a href="/cancellation-policy" target="_blank">
            Cancellation Policy
          </a>
          , and I have read the{" "}
          <a href="/privacy-policy" target="_blank">
            Privacy Policy
          </a>
          .
        </label>
        <Turnstile data={data} onToken={setToken} />
        <button
          className="button checkout-pay"
          disabled={!!busy || (!token && !data.localTestMode)}
        >
          {busy === "creating"
            ? "Creating secure payment session…"
            : busy === "redirecting"
              ? "Redirecting to secure payment…"
              : `Pay ${formatMinorAmount(total, currency)} ${currency} securely`}
        </button>
        <p className="checkout-secure" aria-live="polite">
          {busy
            ? "Please don’t close this page."
            : "You’ll choose a payment method and enter your payment details on our payment processor’s secure hosted page. CodesBoxs never sees or stores your card number or security code."}
        </p>
        <p className="checkout-secure">
          Payments are processed by our payment processor, PayMeGate.
          Cancellations and refunds are handled by CodesBoxs as described in our{" "}
          <a href="/cancellation-policy">Cancellation Policy</a> and{" "}
          <a href="/refund-policy">Refund Policy</a>.
        </p>
        {!data.turnstileSiteKey && !data.localTestMode && (
          <p>
            Secure checkout is temporarily unavailable. Email{" "}
            <a href="mailto:support@codesboxs.com">support@codesboxs.com</a>.
          </p>
        )}
      </fieldset>
    </form>
  );
}

function QuoteRequestForm({
  data,
  cart,
  onDone,
  onError,
}: {
  data: SiteData;
  cart: ServerCart;
  onDone: (r: { id: string; accessKey: string; message: string }) => void;
  onError: (message: string) => void;
}) {
  const [currency, setCurrency] = useDisplayCurrency();
  const [token, setToken] = useState(""),
    [busy, setBusy] = useState(false);
  return (
    <form
      className="form-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        onError("");
        const f = new FormData(e.currentTarget);
        try {
          const r = await request("/api/guest/requests", {
            cartId: cart.id,
            cartKey: cart.key,
            name: f.get("name"),
            email: f.get("email"),
            country: String(f.get("country")).toUpperCase(),
            company: f.get("company"),
            notes: f.get("notes"),
            requestType: f.get("requestType"),
            currency: f.get("currency"),
            consent: f.get("consent") === "on",
            turnstileToken: token,
            website: f.get("website"),
          });
          onDone(
            r as unknown as { id: string; accessKey: string; message: string },
          );
        } catch (e) {
          onError((e as Error).message);
        } finally {
          setBusy(false);
          setToken("");
        }
      }}
    >
      <label className="field">
        Full name
        <input
          name="name"
          required
          minLength={2}
          maxLength={100}
          autoComplete="name"
        />
      </label>
      <label className="field">
        Email
        <input
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label className="field">
        Country
        <select name="country" required defaultValue="" autoComplete="country">
          <option value="" disabled>
            Select country
          </option>
          {countries().map((c) => (
            <option key={c.code} value={c.code}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <label className="field">
        Company (optional)
        <input name="company" maxLength={150} autoComplete="organization" />
      </label>
      <label className="field">
        Request type
        <select name="requestType">
          <option value="quote">Request quotation</option>
          <option value="invoice">Request invoice</option>
        </select>
      </label>
      <label className="field">
        Preferred currency
        <select
          name="currency"
          value={currency}
          onChange={(event) =>
            setCurrency(event.target.value as DisplayCurrency)
          }
        >
          {displayCurrencies.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="field">
        Project requirements
        <textarea name="notes" maxLength={4000} />
      </label>
      <label className="honeypot" aria-hidden="true">
        Website
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <PolicyLinks />
      <label>
        <input name="consent" type="checkbox" required /> I consent to
        processing this request and agree to the linked Terms, Privacy, Refund
        and Delivery policies.
      </label>
      <Turnstile data={data} onToken={setToken} />
      <button
        className="button"
        disabled={busy || (!token && !data.localTestMode)}
      >
        {busy ? "Sending…" : "Send request — no payment taken"}
      </button>
    </form>
  );
}

export function GuestCommercePage({ data }: { data: SiteData }) {
  const path = data.path;
  const records = data.pricing || [];
  const [items, setItems] = useState<Selection>([]),
    [ready, setReady] = useState(false),
    [notice, setNotice] = useState(""),
    [error, setError] = useState("");
  const [cart, setCart] = useState<ServerCart | null>(null),
    [cartError, setCartError] = useState("");
  const [receipt, setReceipt] = useState<{
    id: string;
    accessKey: string;
    message: string;
  } | null>(null);
  const [payments, setPayments] = useState<{
    enabled: boolean;
    mode?: string;
  } | null>(null);
  const [previous, setPrevious] = useState<PaymentRef | null>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      let selection = readSelection();
      // "Buy Now" links carry only a package ID; the server prices it.
      const requested = new URLSearchParams(window.location.search).get(
        "package",
      );
      if (path === "/checkout" && requested) {
        const record = records.find(
          (r) => r.id === requested && isPayablePackage(r),
        );
        if (record) {
          selection = [
            {
              service: String(record.service_slug),
              packageId: String(record.id),
              quantity: 1,
            },
          ];
          writeSelection(selection);
        } else
          setNotice(
            "That package isn’t available for online purchase. Choose another package or request a quote.",
          );
      }
      setItems(selection);
      setPrevious(readPaymentRef());
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
    // Runs once on load; records come from the server render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path]);
  useEffect(() => {
    let active = true;
    if (path === "/checkout" || path === "/cart")
      request("/api/payments/readiness", undefined, "GET")
        .then((r) => {
          if (active)
            setPayments({
              enabled: r.enabled === true,
              mode: typeof r.mode === "string" ? r.mode : undefined,
            });
        })
        .catch(() => {
          if (active) setPayments({ enabled: false });
        });
    return () => {
      active = false;
    };
  }, [path]);
  const selectionKey = JSON.stringify(items);
  useEffect(() => {
    // Server-validated cart: authoritative titles, prices and billing type.
    let active = true;
    const selection = JSON.parse(selectionKey) as Selection;
    if (!ready || !selection.length) return;
    request("/api/guest/carts", selection)
      .then((r) => {
        if (active) {
          setCart(r as unknown as ServerCart);
          setCartError("");
        }
      })
      .catch((e) => {
        if (active) {
          setCart(null);
          setCartError((e as Error).message);
        }
      });
    return () => {
      active = false;
    };
  }, [ready, selectionKey]);

  if (path === "/checkout/success" || path === "/checkout/cancel")
    return (
      <Section title={path.endsWith("success") ? "Your order" : "Your payment"}>
        <PaymentResult cancelled={path.endsWith("cancel")} />
        <p>
          <a href="/order-status">Order status lookup</a> ·{" "}
          <a href="/contact">Contact support</a>
        </p>
      </Section>
    );
  if (path === "/order-status")
    return (
      <Section title="Check an order or request">
        <StatusLookup />
      </Section>
    );
  if (receipt)
    return (
      <Section title="Request received — no payment taken">
        <p>{receipt.message}</p>
        <p>
          Save these private details securely. The access key is not emailed or
          included in a URL.
        </p>
        <dl className="order-reference">
          <div>
            <dt>Reference</dt>
            <dd>
              <code>{receipt.id}</code>
            </dd>
          </div>
          <div>
            <dt>Private access key</dt>
            <dd>
              <code>{receipt.accessKey}</code>
            </dd>
          </div>
        </dl>
        <a href="/order-status">Check request status</a>
      </Section>
    );

  const allPayable =
    !!cart &&
    cart.items.length > 0 &&
    cart.items.every(
      (i) =>
        !!i.packageId && i.amountMinor !== null && i.billing === "one_time",
    ) &&
    new Set(cart.items.map((i) => i.currency)).size === 1;
  const canPay = allPayable && !!payments?.enabled;
  const remove = (index: number) => {
    const next = items.filter((_, n) => n !== index);
    setItems(next);
    writeSelection(next);
    setCart(null);
  };
  const steps = (
    <ol className="checkout-steps" aria-label="Checkout progress">
      <li aria-current={path === "/cart" ? "step" : undefined}>Cart</li>
      <li aria-current={path === "/checkout" ? "step" : undefined}>
        Details &amp; billing
      </li>
      <li>Secure payment</li>
      <li>Confirmation</li>
    </ol>
  );
  return (
    <Section title={path === "/cart" ? "Your cart" : "Secure checkout"}>
      {steps}
      {ready && !!items.length && <CurrencySelector />}
      {notice && <p role="alert">{notice}</p>}
      {previous && path === "/checkout" && (
        <p className="panel" role="note">
          You started an order earlier in this tab.{" "}
          <a href="/checkout/success">View its status</a> before paying again to
          avoid a duplicate purchase.
        </p>
      )}
      {!ready ? (
        <p role="status">Loading your selection…</p>
      ) : !items.length ? (
        <div className="panel">
          <p>Your cart is empty.</p>
          <a className="button" href="/pricing">
            Browse packages
          </a>
        </div>
      ) : !cart ? (
        cartError ? (
          <p role="alert">
            {cartError} <a href="/pricing">Choose packages again</a>.
          </p>
        ) : (
          <p role="status">Checking current prices…</p>
        )
      ) : path === "/cart" ? (
        <div className="checkout-grid">
          <div className="panel">
            <h2>Selected services</h2>
            <ul className="check-list">
              {cart.items.map((item, i) => (
                <li key={item.service + item.packageId}>
                  <span>
                    {item.title}
                    {item.quantity > 1 ? ` × ${item.quantity}` : ""} —{" "}
                    {item.amountMinor === null
                      ? "priced by quotation"
                      : `${formatMinorAmount(item.amountMinor, item.currency)} ${item.currency}`}
                  </span>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => remove(i)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
            {canPay ? (
              <a className="button" href="/checkout">
                Proceed to checkout
              </a>
            ) : (
              <>
                <p>
                  {allPayable
                    ? "Online payment is temporarily unavailable. Continue to request an invoice instead."
                    : "Your cart includes services priced by written quotation. Continue to send a quote request — no payment is taken. To pay online now, choose a fixed-price package."}
                </p>
                <a className="button" href="/checkout">
                  Continue
                </a>
              </>
            )}
          </div>
          <OrderSummary items={cart.items} records={records} />
        </div>
      ) : (
        <div className="checkout-grid">
          <div>
            {canPay ? (
              <PaymentForm
                data={data}
                cart={cart}
                mode={payments?.mode}
                onError={setError}
              />
            ) : (
              <>
                <p className="panel">
                  {payments === null
                    ? "Checking payment availability…"
                    : allPayable
                      ? "Online payment is temporarily unavailable. Send an invoice request and we’ll reply with payment instructions. No payment is taken now."
                      : "This selection includes services priced by written quotation, so it can’t be paid online yet. Send a request and we’ll reply with a written quote. No payment is taken now."}
                </p>
                {payments !== null && (
                  <QuoteRequestForm
                    data={data}
                    cart={cart}
                    onDone={setReceipt}
                    onError={setError}
                  />
                )}
              </>
            )}
            {error && (
              <p role="alert" className="checkout-error">
                {error}
              </p>
            )}
          </div>
          <div className="checkout-aside">
            <OrderSummary items={cart.items} records={records} />
            <ul className="check-list checkout-cart-items">
              {cart.items.map((item, i) => (
                <li key={item.service + item.packageId}>
                  <span>{item.title}</span>
                  <button
                    type="button"
                    className="button button-secondary"
                    onClick={() => remove(i)}
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      <p>
        <a href="/pricing">Browse packages</a> ·{" "}
        <a href="/order-status">Order status lookup</a> ·{" "}
        <a href="/contact">Contact support</a>
      </p>
    </Section>
  );
}
