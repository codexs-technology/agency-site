import { z } from "zod";
import { policyEffectiveDate } from "./policies";

/** ISO 3166-1 alpha-2 codes; display names come from Intl.DisplayNames. */
export const countryCodes =
  "AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW".split(
    " ",
  );

/** Policies the buyer accepts at checkout; stored with the order. */
export const checkoutTermsVersion = `policies-${policyEffectiveDate}`;

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const billingSchema = z
  .object({
    line1: text(3, 200),
    line2: text(0, 200).default(""),
    city: text(2, 100),
    region: text(0, 100).default(""),
    postalCode: z
      .string()
      .trim()
      .max(20)
      .regex(/^[A-Za-z0-9 -]*$/)
      .default(""),
    country: z
      .string()
      .transform((s) => s.toUpperCase())
      .refine((s) => countryCodes.includes(s)),
  })
  .strict();
export type Billing = z.infer<typeof billingSchema>;

/** POST /api/checkout. No amount, currency or price is ever accepted from the client. */
export const checkoutSchema = z
  .object({
    cartId: z.string().regex(/^[a-f0-9]{64}$/),
    cartKey: z.string().regex(/^[a-f0-9]{64}$/),
    name: text(2, 100),
    email: z
      .email()
      .max(254)
      .transform((s) => s.toLowerCase()),
    company: text(0, 150).default(""),
    billing: billingSchema,
    requirements: text(0, 4000).default(""),
    consent: z.literal(true),
    turnstileToken: z.string().max(2048),
    website: z.string().max(200).default(""),
  })
  .strict();

/**
 * A package can be bought online only when it is owner-approved, published,
 * one-time, priced and linked to a service. Everything else stays quote-only.
 */
export function isPayablePackage(record: Record<string, unknown> | undefined) {
  return (
    !!record &&
    record.approved === 1 &&
    record.status === "published" &&
    record.billing === "one_time" &&
    typeof record.amount_minor === "number" &&
    record.amount_minor > 0 &&
    typeof record.currency === "string" &&
    typeof record.service_slug === "string" &&
    /^[a-z0-9-]{2,100}$/.test(record.service_slug)
  );
}
export function payablePackageForService(
  records: Record<string, unknown>[] | undefined,
  slug: string,
) {
  return (records || []).find(
    (r) => r.service_slug === slug && isPayablePackage(r),
  );
}
export const checkoutHref = (packageId: string) =>
  `/checkout?package=${encodeURIComponent(packageId)}`;
export function packageFeatures(record: Record<string, unknown>): string[] {
  try {
    const parsed = JSON.parse(String(record.features_json));
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}
