import { PUBLIC_CHECKOUT_SUSPENDED } from "./checkout-suspension";
import { PAYMEGATE, payMeGateConfig } from "./paymegate";
import type { Env } from "./types";

/** Server-only contract. Provider stays disabled unless explicitly configured. */
export type CheckoutOrder = {
  id: string;
  customerEmail: string;
  amountMinor: number;
  currency: string;
  idempotencyKey: string;
};
export type VerifiedPaymentEvent = {
  eventId: string;
  orderId: string;
  paymentId: string;
  amountMinor: number;
  currency: string;
  status: "paid" | "failed" | "refunded" | "partially_refunded";
};
export interface PaymentProvider {
  readonly name: string;
  createCheckout(
    order: CheckoutOrder,
    returnUrl: string,
  ): Promise<{ checkoutId: string; hostedUrl: string }>;
  verifyWebhook(
    rawBody: string,
    headers: Headers,
  ): Promise<VerifiedPaymentEvent>;
  reconcile(paymentId: string): Promise<VerifiedPaymentEvent>;
  refund(
    paymentId: string,
    amountMinor: number,
    idempotencyKey: string,
  ): Promise<{ refundId: string; status: "pending" | "succeeded" | "failed" }>;
}
/** Public message while online checkout is switched off. */
export const CHECKOUT_DISABLED_REASON =
  "Online checkout is temporarily unavailable. Contact us or send a project inquiry for package orders and payment arrangements. No payment is taken on this website.";

/**
 * Public readiness. Disabled while PUBLIC_CHECKOUT_SUSPENDED is true, and otherwise
 * unless PAYMENTS_ENABLED is exactly "true" and every PayMeGate setting validates.
 * Never reveals which variable is missing.
 */
export function paymentReadiness(env?: Partial<Env>) {
  if (PUBLIC_CHECKOUT_SUSPENDED || env?.PAYMENTS_ENABLED !== "true")
    return {
      enabled: false as boolean,
      provider: null as string | null,
      checkout: "disabled" as const,
      reason: CHECKOUT_DISABLED_REASON,
    };
  const { config } = payMeGateConfig(env);
  if (!config)
    return {
      enabled: false as boolean,
      provider: PAYMEGATE as string | null,
      reason:
        "Online payment is temporarily unavailable. Submit a quote or invoice request instead.",
    };
  return {
    enabled: true as boolean,
    provider: PAYMEGATE as string | null,
    mode: config.mode,
    reason: "",
  };
}
